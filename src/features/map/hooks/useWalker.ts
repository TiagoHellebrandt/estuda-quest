import { useCallback, useEffect, useRef, useState } from 'react';
import { Easing, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { useReduceMotion } from '../../../ui/useReduceMotion';
import type { Facing } from '../../../ui/Avatar';
import { direction, type Point } from '../logic/grid';

export type Walker = {
  position: Point;
  facing: Facing;
  walking: boolean;
  // Posição em casas, animada na thread de UI; a tela multiplica pelo tamanho da casa.
  x: SharedValue<number>;
  y: SharedValue<number>;
  walk: (path: readonly Point[], onArrive?: () => void) => void;
  /** Vira o personagem parado (ex.: para o baú, ao chegar). */
  face: (facing: Facing) => void;
};

// O JS decide a casa de cada passo (e para onde o personagem olha); o Reanimated só desliza
// entre uma casa e a outra. Com reduzir movimento, vai direto ao fim.
export function useWalker(start: Point, stepMs = 150): Walker {
  const reduceMotion = useReduceMotion();
  const [position, setPosition] = useState(start);
  const [facing, setFacing] = useState<Facing>('down');
  const [walking, setWalking] = useState(false);
  const x = useSharedValue(start.x);
  const y = useSharedValue(start.y);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = useRef(start);

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => stop, []);

  const walk = useCallback(
    (path: readonly Point[], onArrive?: () => void) => {
      stop();
      if (path.length === 0) {
        setWalking(false);
        onArrive?.();
        return;
      }
      if (reduceMotion) {
        const last = path[path.length - 1];
        const before = path[path.length - 2] ?? current.current;
        current.current = last;
        x.value = last.x;
        y.value = last.y;
        setFacing(direction(before, last));
        setPosition(last);
        setWalking(false);
        onArrive?.();
        return;
      }
      setWalking(true);
      const steps = [...path];
      const next = () => {
        const step = steps.shift();
        if (!step) {
          timer.current = null;
          setWalking(false);
          onArrive?.();
          return;
        }
        setFacing(direction(current.current, step));
        current.current = step;
        setPosition(step);
        x.value = withTiming(step.x, { duration: stepMs, easing: Easing.linear });
        y.value = withTiming(step.y, { duration: stepMs, easing: Easing.linear });
        timer.current = setTimeout(next, stepMs);
      };
      next();
    },
    [reduceMotion, stepMs, x, y],
  );

  return { position, facing, walking, x, y, walk, face: setFacing };
}
