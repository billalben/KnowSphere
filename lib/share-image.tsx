import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

interface ShareImage {
  /** Short line above the title. */
  label: string;
  title: string;
  /** Short facts along the bottom. */
  facts?: string[];
}

/** The picture shown when a link is shared in chats and social posts. */
export async function renderShareImage({ label, title, facts = [] }: ShareImage) {
  const logo = await readFile(join(process.cwd(), "public/logo.png"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "white",
          backgroundImage: "linear-gradient(135deg, #4338ca, #1e1b4b)",
        }}
      >
        {[90, 180, 280, 390, 510].map((radius) => (
          <div
            key={radius}
            style={{
              position: "absolute",
              left: 990 - radius,
              top: 130 - radius,
              width: radius * 2,
              height: radius * 2,
              borderRadius: radius,
              border: "2px solid rgba(255, 255, 255, 0.14)",
            }}
          />
        ))}

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              display: "flex",
              padding: 10,
              borderRadius: 16,
              background: "white",
            }}
          >
            {/* next/image doesn't work inside a generated image. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              width={48}
              height={48}
              src={`data:image/png;base64,${logo.toString("base64")}`}
            />
          </div>
          <div style={{ fontSize: 36 }}>KnowSphere</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 32, color: "#c7d2fe" }}>{label}</div>
          <div
            style={{
              display: "block",
              fontSize: title.length > 50 ? 64 : 80,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              lineClamp: 3,
            }}
          >
            {title}
          </div>
        </div>

        <div style={{ display: "flex", gap: 40, fontSize: 30, height: 40 }}>
          {facts.map((fact) => (
            <div key={fact}>{fact}</div>
          ))}
        </div>
      </div>
    ),
    SHARE_IMAGE_SIZE,
  );
}
