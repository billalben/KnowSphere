import "server-only";

import { stripe } from "@/lib/stripe";

type CourseProductInput = {
  title: string;
  description?: string;
  priceCents: number;
};

export type CourseProduct = { productId: string; priceId: string };

export async function createCourseProduct({
  title,
  description,
  priceCents,
}: CourseProductInput): Promise<CourseProduct> {
  const product = await stripe.products.create({
    name: title,
    ...(description ? { description } : {}),
    default_price_data: {
      currency: "usd",
      unit_amount: priceCents,
    },
  });

  return {
    productId: product.id,
    priceId: String(product.default_price),
  };
}

async function getProductId(priceId: string): Promise<string> {
  const price = await stripe.prices.retrieve(priceId);
  return typeof price.product === "string" ? price.product : price.product.id;
}

/**
 * Takes a product off sale. Stripe refuses to delete a product that has prices,
 * so it is archived instead. Best-effort: a missing product must never fail the
 * caller.
 */
export async function archiveCourseProduct(productId: string): Promise<void> {
  try {
    await stripe.products.update(productId, { active: false });
  } catch (error) {
    console.error("Failed to archive Stripe product:", productId, error);
  }
}

/** Same as `archiveCourseProduct`, for when only the price id is known. */
export async function archiveCourseProductByPriceId(
  priceId: string,
): Promise<void> {
  try {
    await archiveCourseProduct(await getProductId(priceId));
  } catch (error) {
    console.error("Failed to resolve Stripe price:", priceId, error);
  }
}

type SyncCourseProductInput = {
  /** Null for a course that has never been paid. */
  currentPriceId: string | null;
  title: string;
  description?: string;
  priceCents: number;
};

export type SyncCourseProductResult = {
  /** The price id to store on the course. */
  priceId: string | null;
  /** Undoes the Stripe side if the DB write fails. Best-effort. */
  revert: () => Promise<void>;
};

const nothingToRevert = async () => {};

/**
 * Brings a course's Stripe product in line with its editable fields.
 *
 * - Free courses never need a product. One that used to be paid keeps its
 *   product, so it can go back to being paid.
 * - Free -> paid creates the product.
 * - Prices are immutable in Stripe, so a price change creates a new price,
 *   makes it the default, and archives the old one.
 */
export async function syncCourseProduct({
  currentPriceId,
  title,
  description,
  priceCents,
}: SyncCourseProductInput): Promise<SyncCourseProductResult> {
  if (!currentPriceId) {
    if (priceCents === 0) return { priceId: null, revert: nothingToRevert };

    const created = await createCourseProduct({
      title,
      description,
      priceCents,
    });
    return {
      priceId: created.priceId,
      revert: () => archiveCourseProduct(created.productId),
    };
  }

  const currentPrice = await stripe.prices.retrieve(currentPriceId);
  const productId =
    typeof currentPrice.product === "string"
      ? currentPrice.product
      : currentPrice.product.id;

  await stripe.products.update(productId, {
    name: title,
    description: description ?? "",
  });

  const samePrice =
    currentPrice.unit_amount === priceCents && currentPrice.currency === "usd";

  if (priceCents === 0 || samePrice) {
    return { priceId: currentPriceId, revert: nothingToRevert };
  }

  const newPrice = await stripe.prices.create({
    product: productId,
    currency: "usd",
    unit_amount: priceCents,
  });

  await stripe.products.update(productId, { default_price: newPrice.id });
  // Archive the previous price so it can't be selected for new checkouts.
  await stripe.prices.update(currentPriceId, { active: false }).catch(() => {});

  return {
    priceId: newPrice.id,
    revert: async () => {
      try {
        await stripe.prices.update(currentPriceId, { active: true });
        await stripe.products.update(productId, {
          default_price: currentPriceId,
        });
        await stripe.prices.update(newPrice.id, { active: false });
      } catch (error) {
        console.error("Failed to revert Stripe price:", currentPriceId, error);
      }
    },
  };
}
