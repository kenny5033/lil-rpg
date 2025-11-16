import { GameManager } from "./GameManager";
import { Character } from "./player/Character";
import { Scene } from "./visuals/Scene";
import { CanvasScreen, IScreen } from "./visuals/Screen";
import { Sprite } from "./visuals/Sprite";

const fps = 60;
const tickRate = 1000 / fps;

const gameManager = GameManager.getHandle();
const scene: Scene = new Scene();

const canvas = document.getElementById('game') as HTMLCanvasElement;
canvas.tabIndex = 1;
const screen: IScreen = new CanvasScreen(canvas);
screen.setRootNode(scene);
screen.setFPS(fps);

const characterSprite = new Sprite("/textures/character.png");
characterSprite.scaleBy(4);
const character = new Character("The Noble One", characterSprite);
scene.addNode(character);
GameManager.registerGameObject(character, true);
character.share();

let timeAnchor = performance.now();
const gameLoop = setInterval(() => {
  const now = performance.now();

  gameManager.update(now - timeAnchor);

  timeAnchor = now;
}, tickRate);