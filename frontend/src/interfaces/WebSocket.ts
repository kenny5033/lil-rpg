export interface ITopicPublisher {
  publish(topic: string, msg: any): void;
}

export type TopicCallback = (msg: any) => void;

export interface ITopicSubscriber {
  subscribe(topic: string, callback: TopicCallback): void;
}
