import utilStore, { UtilStore } from './utilStore';

export interface RootStore {
  utilStore: UtilStore;
}

export default (() => {
  let instance: RootStore | undefined;
  const initialize = () => ({
    utilStore,
  });

  return () => {
    if (!instance) {
      instance = initialize();
    }
    return instance;
  };
})();
