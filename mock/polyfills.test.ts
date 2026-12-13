// O Hermes do Expo Go não tem BroadcastChannel, Event, EventTarget, MessageEvent nem CloseEvent,
// e o msw usa todos ao carregar. Aqui o Jest apaga os cinco e confere que, com mock/polyfills
// antes, o msw/native e os handlers carregam.
const NAMES = ['BroadcastChannel', 'Event', 'EventTarget', 'MessageEvent', 'CloseEvent'] as const;

type Globals = Record<string, unknown>;
const globals = globalThis as unknown as Globals;
const saved: Globals = {};
// requireActual respeita o jest.isolateModules: cada teste carrega os módulos do zero.
const load = (path: string): unknown => jest.requireActual(path);

function removeAll() {
  for (const name of NAMES) delete globals[name];
}

function loadPolyfills() {
  jest.isolateModules(() => {
    load('./polyfills');
  });
}

beforeEach(() => {
  for (const name of NAMES) saved[name] = globals[name];
});

afterEach(() => {
  for (const name of NAMES) {
    if (typeof saved[name] === 'undefined') delete globals[name];
    else globals[name] = saved[name];
  }
});

describe('mock/polyfills', () => {
  it('sem os cinco globais, carrega o msw/native e os handlers sem erro', () => {
    removeAll();

    jest.isolateModules(() => {
      load('./polyfills');
      for (const name of NAMES) expect(typeof globals[name]).toBe('function');
      expect(() => load('msw/native')).not.toThrow();
      expect(() => load('./msw')).not.toThrow();
    });
  });

  it('não troca um global que já existe', () => {
    removeAll();
    const planted = NAMES.filter((name) => name !== 'BroadcastChannel').map((name) => {
      const sentinel = function Sentinel() {};
      globals[name] = sentinel;
      return [name, sentinel] as const;
    });

    loadPolyfills();

    for (const [name, sentinel] of planted) expect(globals[name]).toBe(sentinel);
    expect(typeof globals.BroadcastChannel).toBe('function');
  });

  it('os substitutos funcionam no básico', () => {
    removeAll();
    loadPolyfills();

    const channel = new BroadcastChannel('msw');
    expect(() => channel.postMessage('oi')).not.toThrow();
    expect(() => channel.close()).not.toThrow();

    const target = new EventTarget();
    const heard: string[] = [];
    const listener = (event: Event) => heard.push(event.type);
    target.addEventListener('ping', listener);
    target.dispatchEvent(new Event('ping'));
    target.removeEventListener('ping', listener);
    target.dispatchEvent(new Event('ping'));
    expect(heard).toEqual(['ping']);

    const once: string[] = [];
    target.addEventListener('pong', () => once.push('pong'), { once: true });
    target.dispatchEvent(new Event('pong'));
    target.dispatchEvent(new Event('pong'));
    expect(once).toEqual(['pong']);

    const message = new MessageEvent('message', { data: 42, origin: 'mock' });
    expect(message.type).toBe('message');
    expect(message.data).toBe(42);
    expect(message.origin).toBe('mock');

    const close = new CloseEvent('close', { code: 1000, reason: 'fim', wasClean: true });
    expect([close.code, close.reason, close.wasClean]).toEqual([1000, 'fim', true]);
  });

  it('stopImmediatePropagation corta os próximos ouvintes', () => {
    removeAll();
    loadPolyfills();

    const event = new Event('ping');
    event.stopPropagation();
    expect(event.cancelBubble).toBe(true);

    const target = new EventTarget();
    const heard: string[] = [];
    target.addEventListener('ping', (e: Event) => {
      heard.push('primeiro');
      e.stopImmediatePropagation();
    });
    target.addEventListener('ping', () => heard.push('segundo'));
    target.dispatchEvent(new Event('ping'));
    expect(heard).toEqual(['primeiro']);
  });

  it('depois do despacho, o mesmo evento parado chega de novo aos ouvintes (como no DOM)', () => {
    removeAll();
    loadPolyfills();

    const event = new Event('ping');
    const first = new EventTarget();
    first.addEventListener('ping', (e: Event) => e.stopImmediatePropagation());
    first.dispatchEvent(event);

    const second = new EventTarget();
    const heard: string[] = [];
    second.addEventListener('ping', () => heard.push('ouviu'));
    second.dispatchEvent(event);
    expect(heard).toEqual(['ouviu']);
  });
});
