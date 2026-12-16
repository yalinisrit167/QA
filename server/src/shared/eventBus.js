import { EventEmitter } from 'node:events';

const bus = new EventEmitter();

export const DOMAIN_EVENTS = {
  QUESTION_CREATED: 'QUESTION_CREATED',
  ANSWER_CREATED: 'ANSWER_CREATED',
  ANSWER_ACCEPTED: 'ANSWER_ACCEPTED',
  ANSWER_VOTED: 'ANSWER_VOTED',
  MODERATION_ACTION: 'MODERATION_ACTION'
};

export function emitDomainEvent(eventName, payload) {
  if (process.env.NODE_ENV !== 'test') {
    console.info(`[EventBus] ${eventName}`, JSON.stringify(payload));
  }
  bus.emit(eventName, payload);
}

export function subscribeDomainEvent(eventName, handler) {
  bus.on(eventName, handler);
  return () => bus.off(eventName, handler);
}
