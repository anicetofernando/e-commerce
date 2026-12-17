import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { detectImageExtension, cloudinarySignature } = await import("./uploads");

describe("detectImageExtension", () => {
  it("recognises JPEG, PNG and WebP by their bytes", () => {
    expect(detectImageExtension(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]))).toBe("jpg");
    expect(detectImageExtension(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe("png");
    expect(detectImageExtension(Buffer.from("RIFF0000WEBPVP8 ", "ascii"))).toBe("webp");
  });
  it("rejects anything else, whatever its name", () => {
    expect(detectImageExtension(Buffer.from("<?php echo 1; ?>"))).toBeNull();
    expect(detectImageExtension(Buffer.from("GIF89a"))).toBeNull();
  });
});

describe("cloudinarySignature", () => {
  it("matches Cloudinary's documented example", () => {
    // https://cloudinary.com/documentation/authentication_signatures
    expect(
      cloudinarySignature({ timestamp: "1315060510", public_id: "sample_image", eager: "w_400,h_300,c_pad|w_260,h_200,c_crop" }, "abcd"),
    ).toBe("bfd09f95f331f558cbd1320e67aa8d488770583e");
  });
});
