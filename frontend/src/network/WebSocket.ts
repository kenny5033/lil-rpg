import type { ITopicPublisher, ITopicSubscriber, TopicCallback } from "../interfaces/WebSocket";

export class WebSocketManager implements ITopicPublisher, ITopicSubscriber {
    private socket: WebSocket;
    private subscriptions: Map<string, Array<TopicCallback>> = new Map();

    constructor(url: string) {
        this.socket = this.openSocket(url);
    }

    private openSocket(url: string): WebSocket {
        const socket = new WebSocket(url);

        socket.onopen = () => {
            console.log('WebSocket connection established');
        };

        socket.onclose = () => {
            console.log('WebSocket connection closed');
            this.socket = this.openSocket(url);
        };

        socket.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        socket.addEventListener('message', (event) => {
            const data = JSON.parse(event.data);
            this.subscriptions.get(data.topic)?.forEach(callback => callback(data.msg));
        });

        return socket;
    }

    publish(topic: string, msg: any): void {
        const message = JSON.stringify({ topic, msg });

        if (this.socket.readyState === WebSocket.OPEN)
            this.socket.send(message);
    }

    subscribe(topic: string, callback: TopicCallback): void {
        if (!this.subscriptions.has(topic))
            this.subscriptions.set(topic, []);

        this.subscriptions.get(topic)?.push(callback);
    }
}