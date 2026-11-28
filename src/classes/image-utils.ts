export class ImageUtils {
  static toBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => resolve(reader.result as string));
      reader.addEventListener("error", () =>
        reject(new Error("Could not read the image"))
      );
      reader.readAsDataURL(file);
    });
  }
}
