function cachingDecoratorNew(func) {
  const cache = new Map();

  return function (...args) {
    const key = md5(JSON.stringify(args));
    if (cache.has(key)) {
      return `Из кеша: ${cache.get(key)}`;
    }

    const result = func.apply(this, args);
    cache.set(key, result);
    if (cache.size > 5) {
      cache.delete(cache.keys().next().value);
    }
    return `Вычисляем: ${result}`;
  };
}

function debounceDecoratorNew(func, delay) {
  let timeoutId;

  function wrapper(...args) {
    wrapper.allCount++;
    const invoke = () => {
      wrapper.count++;
      return func.apply(this, args);
    };

    if (wrapper.allCount === 1) {
      return invoke();
    }

    clearTimeout(timeoutId);
    timeoutId = setTimeout(invoke, delay);
  }

  wrapper.count = 0;
  wrapper.allCount = 0;
  return wrapper;
}
