import { IRenderable } from "../interfaces/Drawable";

export interface IScreen {
    setFPS(fps: number): void;
    setRootNode(node: IRenderable): void;
}

export class CanvasScreen implements IScreen {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private rootNode: IRenderable | null = null;
    private renderIntervalId: number | null = null;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        const context = this.canvas.getContext('2d');
        if (!context) {
            throw new Error("Unable to get 2D context from canvas");
        }
        this.ctx = context;
        this.ctx.imageSmoothingEnabled = false;
    }

    clear(): void {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    setRootNode(node: IRenderable): void {
        this.rootNode = node;
    }
    
    setFPS(fps: number): void {
        if (this.renderIntervalId !== null)
            clearInterval(this.renderIntervalId);

        this.renderIntervalId = setInterval(() => {
            this.clear();
            if (this.rootNode) {
                this.rootNode.render(this.ctx);
            }
        }, 1000 / fps);
    }
}