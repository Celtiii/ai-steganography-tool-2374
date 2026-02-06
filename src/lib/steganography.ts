/**
 * LSB (Least Significant Bit) Steganography Implementation
 * 
 * This module provides functions to hide and extract text messages within images
 * by manipulating the least significant bits of pixel color values.
 * 
 * The technique is virtually undetectable to the human eye because changing
 * the LSB of a color value (0-255) only changes the color by at most 1 unit.
 */

// Magic bytes to identify encoded images
const MAGIC_HEADER = "STEGO";
const DELIMITER = "\x00\x00\x00";

/**
 * Encode a secret message into an image using LSB steganography
 */
export async function encodeMessage(
  imageFile: File,
  message: string,
  password?: string
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Could not get canvas context"));
            return;
          }

          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const pixels = imageData.data;

          // Optionally encrypt message with password
          let finalMessage = message;
          if (password) {
            finalMessage = xorEncrypt(message, password);
          }

          // Prepare message with header and delimiter
          const fullMessage = MAGIC_HEADER + finalMessage + DELIMITER;
          const binaryMessage = stringToBinary(fullMessage);

          // Check if message fits in image
          const maxBits = Math.floor((pixels.length / 4) * 3); // 3 channels per pixel (skip alpha)
          if (binaryMessage.length > maxBits) {
            reject(new Error(`Message too long. Max ${Math.floor(maxBits / 8)} characters for this image.`));
            return;
          }

          // Encode message into LSBs
          let bitIndex = 0;
          for (let i = 0; i < pixels.length && bitIndex < binaryMessage.length; i++) {
            // Skip alpha channel (every 4th byte)
            if ((i + 1) % 4 === 0) continue;

            const bit = parseInt(binaryMessage[bitIndex], 2);
            pixels[i] = (pixels[i] & 0xFE) | bit; // Set LSB
            bitIndex++;
          }

          ctx.putImageData(imageData, 0, 0);

          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob);
              } else {
                reject(new Error("Failed to create image blob"));
              }
            },
            "image/png",
            1.0
          );
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };

    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(imageFile);
  });
}

/**
 * Decode a secret message from an image using LSB steganography
 */
export async function decodeMessage(
  imageFile: File,
  password?: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Could not get canvas context"));
            return;
          }

          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const pixels = imageData.data;

          // Extract bits from LSBs
          let binaryString = "";
          for (let i = 0; i < pixels.length; i++) {
            // Skip alpha channel
            if ((i + 1) % 4 === 0) continue;
            binaryString += (pixels[i] & 1).toString();
          }

          // Convert binary to text
          const text = binaryToString(binaryString);

          // Check for magic header
          if (!text.startsWith(MAGIC_HEADER)) {
            reject(new Error("No hidden message found in this image"));
            return;
          }

          // Extract message between header and delimiter
          const messageStart = MAGIC_HEADER.length;
          const delimiterIndex = text.indexOf(DELIMITER);
          
          if (delimiterIndex === -1) {
            reject(new Error("Message corrupted or incomplete"));
            return;
          }

          let message = text.substring(messageStart, delimiterIndex);

          // Decrypt if password provided
          if (password) {
            message = xorDecrypt(message, password);
          }

          resolve(message);
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };

    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(imageFile);
  });
}

/**
 * Calculate the maximum message capacity of an image
 */
export async function getImageCapacity(imageFile: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.onload = () => {
        const totalPixels = img.width * img.height;
        const usableBits = totalPixels * 3; // 3 color channels
        const usableBytes = Math.floor(usableBits / 8);
        const overhead = MAGIC_HEADER.length + DELIMITER.length;
        resolve(Math.max(0, usableBytes - overhead));
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(imageFile);
  });
}

/**
 * Get image dimensions
 */
export async function getImageDimensions(imageFile: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(imageFile);
  });
}

// Helper: Convert string to binary
function stringToBinary(str: string): string {
  return str
    .split("")
    .map((char) => char.charCodeAt(0).toString(2).padStart(8, "0"))
    .join("");
}

// Helper: Convert binary to string
function binaryToString(binary: string): string {
  let str = "";
  for (let i = 0; i < binary.length; i += 8) {
    const byte = binary.substr(i, 8);
    if (byte.length < 8) break;
    const charCode = parseInt(byte, 2);
    if (charCode === 0) break;
    str += String.fromCharCode(charCode);
  }
  return str;
}

// Simple XOR encryption for password protection
function xorEncrypt(text: string, key: string): string {
  return text
    .split("")
    .map((char, i) =>
      String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(i % key.length))
    )
    .join("");
}

function xorDecrypt(text: string, key: string): string {
  return xorEncrypt(text, key); // XOR is symmetric
}
