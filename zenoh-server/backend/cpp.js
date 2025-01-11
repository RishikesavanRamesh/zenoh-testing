// Correct way to use eventsource with CommonJS
const EventSource = require('eventsource').EventSource;

const es = new EventSource('https://my-server.com/sse');

/*
 * This will listen for events with the field `event: notice`.
 */
es.addEventListener('notice', (event) => {
  console.log('Notice event received:', event.data);
});

/*
 * This will listen for events with the field `event: update`.
 */
es.addEventListener('update', (event) => {
  console.log('Update event received:', event.data);
});

/*
 * The event "message" is a special case, as it will capture events _without_ an
 * event field, as well as events that have the specific type `event: message`.
 * It will not trigger on any other event type.
 */
es.addEventListener('message', (event) => {
  console.log('Message event received:', event.data);
});

/**
 * To explicitly close the connection, call the `close` method.
 * This will prevent any reconnection from happening.
 */
setTimeout(() => {
  console.log('Closing EventSource connection after 10 seconds');
  es.close();
}, 10_000);
