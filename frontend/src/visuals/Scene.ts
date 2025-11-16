import { IRenderable } from "../interfaces/Drawable";

export class Scene implements IRenderable {
    private nodes: IRenderable[] = [];

    addNode(node: IRenderable): void {
        this.nodes.push(node);
    }

    render(ctx: CanvasRenderingContext2D): void {
        this.nodes.forEach(node => node.render(ctx));
    }
}