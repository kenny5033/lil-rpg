import type { IDrawable } from "../interfaces/Drawable";

export class Sprite implements IDrawable {
    image: HTMLImageElement;
    scale: number = 1;

    constructor(imageOrPath: HTMLImageElement | string) {
        if (typeof imageOrPath === 'string') {
            const img = new Image();
            img.src = imageOrPath;
            this.image = img;
        } else {
            this.image = imageOrPath;
        }
    }

    draw(ctx: CanvasRenderingContext2D, x: number, y: number): void {
        ctx.drawImage(this.image, x, y, this.image.width * this.scale, this.image.height * this.scale);
    }

    scaleBy(factor: number): void {
        this.scale *= factor;
    }
}