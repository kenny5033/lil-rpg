import { Sprite } from "../visuals/Sprite";
import type { IDrawable, IRenderable } from "../interfaces/Drawable";
import { Position } from "../interfaces/Position";
import { IRegisterable, IShared, IUpdateable, RegistrationResult } from "../interfaces/GameObject";
import { GameManager } from "../GameManager";

export interface ICharacter {
    getName(): string;
    levelUp(): void;
    dealDamage(enemy: void): void;
    receiveDamage(amount: number): void;
    castSpell(spellName: void): void;
}

enum CharacterActions {
    POSITION_UPDATE
}

type CharacterMsg = {
    action: CharacterActions;
    [key: string]: any;
}

type StatBlock = {
    level: number;
    health: number;
    mana: number;
    speed: number;
}

export class Character implements ICharacter, IRenderable, IUpdateable, IRegisterable, IShared {
    private name: string;
    private stats: StatBlock;
    private position: Position;
    private visualComponents: Array<IDrawable> = [];
    private id?: string;
    private is_local?: boolean;

    constructor(name: string, spriteOrPath: Sprite | string) {
        this.name = name;
        this.stats = {
            level: 1,
            health: 100,
            mana: 50,
            speed: .25 
        };

        this.position = { x: 0, y: 0 };

        this.visualComponents.push(spriteOrPath instanceof Sprite ? spriteOrPath : new Sprite(spriteOrPath));

        GameManager.websocketManager.subscribe(this.id!, (msg: CharacterMsg) => {
            if (msg.action === CharacterActions.POSITION_UPDATE) {
                this.position.x = msg.x;
                this.position.y = msg.y;
            }
        });
    }

    getName(): string {
        return this.name;
    }

    levelUp(): void {
        this.stats.level += 1;
        this.stats.health += 20;
        this.stats.mana += 10;
    }

    dealDamage(enemy: void): void {
        // Placeholder for dealing damage logic
    }

    receiveDamage(amount: number): void {
        this.stats.health -= amount;
        if (this.stats.health < 0) this.stats.health = 0;
    }

    castSpell(spellName: void): void {
        // Placeholder for casting spell logic
    }

    render(ctx: CanvasRenderingContext2D): void {
        this.visualComponents.forEach(component => {
            component.draw(ctx, this.position.x, this.position.y);
        });
    }

    publish(socket: WebSocket): void {
        const topic = 'position_update'
        const message = { x: this.position.x, y: this.position.y };
        const payload = JSON.stringify({ topic, message });
        if (socket.readyState === WebSocket.OPEN) {
            socket.send(payload);
        }
    }

    private move(offset: Position): void {
        this.position.x += offset.x;
        this.position.y += offset.y;
    }

    update (deltaTime: number): void {
        if (!this.is_local)
            return;

        const { KeyInputs, websocketManager } = GameManager;
        const distance = this.stats.speed * deltaTime;
        let moved: boolean = false; 
        let direction: Position = {x: 0, y: 0};

        if (KeyInputs.get("ArrowUp"))
            direction.y -= 1; 
        if (KeyInputs.get("ArrowDown"))
            direction.y += 1;
        if (KeyInputs.get("ArrowLeft"))
            direction.x -= 1;
        if (KeyInputs.get("ArrowRight"))
            direction.x += 1;

        if (direction.x !== 0 || direction.y !== 0) {
            const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
            direction.x /= length;
            direction.y /= length;

            this.move({ x: direction.x * distance, y: direction.y * distance });
            moved = true;
        }

        if (moved && this.id !== undefined)
            websocketManager.publish(`b-go-${this.id}`, {
                    action: CharacterActions.POSITION_UPDATE,
                    x: this.position.x,
                    y: this.position.y,
            } as CharacterMsg);
    }

    register(id: string, local: boolean): RegistrationResult {
        if (this.id !== undefined)
            return RegistrationResult.ALREADY_REGISTERED;

        this.is_local = local;
        this.id = id;
        return RegistrationResult.UPDATEABLE;
    }

    share(): void {
        GameManager.registerExternal(this.id!, this);
    }
}