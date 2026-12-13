// O Hermes do Expo Go 54 não tem BroadcastChannel, Event, EventTarget, MessageEvent nem CloseEvent,
// e o msw usa todos ao carregar (o msw/lib/core/ws.js faz new BroadcastChannel e o
// @mswjs/interceptors estende MessageEvent). Aqui entram substitutos mínimos, só onde faltam: o mock
// não usa WebSocket nem várias abas, então basta o que o msw toca ao carregar e ao tratar o fetch.
// Tem de ser a primeira importação do index.ts.

type Listener = ((event: PolyfillEvent) => void) | { handleEvent: (event: PolyfillEvent) => void };
type ListenerOptions = boolean | { once?: boolean };

interface PolyfillEventInit {
  bubbles?: boolean;
  cancelable?: boolean;
  composed?: boolean;
}

/** Eventos em que stopImmediatePropagation foi chamado: o dispatchEvent para de chamar ouvintes. */
const stoppedEvents = new WeakSet<object>();

class PolyfillEvent {
  readonly type: string;
  readonly bubbles: boolean;
  readonly cancelable: boolean;
  readonly composed: boolean;
  readonly timeStamp = Date.now();
  defaultPrevented = false;
  target: PolyfillEventTarget | null = null;
  currentTarget: PolyfillEventTarget | null = null;
  /** Marcado por stopPropagation; aqui não há árvore, então nada sobe nem desce. */
  cancelBubble = false;

  constructor(type: string, init: PolyfillEventInit = {}) {
    this.type = String(type);
    this.bubbles = init.bubbles ?? false;
    this.cancelable = init.cancelable ?? false;
    this.composed = init.composed ?? false;
  }

  preventDefault(): void {
    if (this.cancelable) this.defaultPrevented = true;
  }

  stopPropagation(): void {
    this.cancelBubble = true;
  }

  stopImmediatePropagation(): void {
    this.cancelBubble = true;
    stoppedEvents.add(this);
  }
}

class PolyfillEventTarget {
  private readonly listeners = new Map<string, { listener: Listener; once: boolean }[]>();

  addEventListener(type: string, listener: Listener | null, options?: ListenerOptions): void {
    if (!listener) return;
    const list = this.listeners.get(type) ?? [];
    if (list.some((entry) => entry.listener === listener)) return;
    const once = typeof options === 'object' && options.once === true;
    list.push({ listener, once });
    this.listeners.set(type, list);
  }

  // Sem fase de captura no substituto: as opções são aceitas como no DOM e não mudam nada.
  removeEventListener(type: string, listener: Listener | null, _options?: ListenerOptions): void {
    const list = this.listeners.get(type);
    if (!list || !listener) return;
    this.listeners.set(
      type,
      list.filter((entry) => entry.listener !== listener),
    );
  }

  dispatchEvent(event: PolyfillEvent): boolean {
    event.target = this;
    event.currentTarget = this;
    for (const { listener, once } of [...(this.listeners.get(event.type) ?? [])]) {
      if (stoppedEvents.has(event)) break;
      if (once) this.removeEventListener(event.type, listener);
      if (typeof listener === 'function') listener.call(this, event);
      else listener.handleEvent(event);
    }
    event.currentTarget = null;
    // Como no DOM, o fim do despacho desfaz o parar: o mesmo evento pode ser despachado de novo.
    stoppedEvents.delete(event);
    event.cancelBubble = false;
    return !event.defaultPrevented;
  }
}

interface PolyfillMessageEventInit extends PolyfillEventInit {
  data?: unknown;
  origin?: string;
}

class PolyfillMessageEvent extends PolyfillEvent {
  readonly data: unknown;
  readonly origin: string;

  constructor(type: string, init: PolyfillMessageEventInit = {}) {
    super(type, init);
    this.data = init.data ?? null;
    this.origin = init.origin ?? '';
  }
}

interface PolyfillCloseEventInit extends PolyfillEventInit {
  code?: number;
  reason?: string;
  wasClean?: boolean;
}

class PolyfillCloseEvent extends PolyfillEvent {
  readonly code: number;
  readonly reason: string;
  readonly wasClean: boolean;

  constructor(type: string, init: PolyfillCloseEventInit = {}) {
    super(type, init);
    this.code = init.code ?? 0;
    this.reason = init.reason ?? '';
    this.wasClean = init.wasClean ?? false;
  }
}

/**
 * Um canal só: dentro do app não há outra aba para ouvir, então postMessage e close não fazem nada
 * e nenhuma mensagem chega aos ouvintes.
 */
class PolyfillBroadcastChannel extends PolyfillEventTarget {
  readonly name: string;

  constructor(name: string) {
    super();
    this.name = String(name);
  }

  postMessage(_message: unknown): void {}

  close(): void {}
}

const globals = globalThis as unknown as Record<string, unknown>;

function define(name: string, value: unknown): void {
  if (typeof globals[name] === 'undefined') globals[name] = value;
}

define('Event', PolyfillEvent);
define('EventTarget', PolyfillEventTarget);
define('MessageEvent', PolyfillMessageEvent);
define('CloseEvent', PolyfillCloseEvent);
define('BroadcastChannel', PolyfillBroadcastChannel);
