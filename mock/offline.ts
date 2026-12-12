// Com o MSW dentro do app a requisição não sai do aparelho, então o modo avião sozinho não
// derruba nada. O NetInfo avisa aqui, e o handler de offline responde como rede caída.
let deviceOnline = true;

export const setDeviceOnline = (online: boolean): void => {
  deviceOnline = online;
};

export const isDeviceOnline = (): boolean => deviceOnline;
