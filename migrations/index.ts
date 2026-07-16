import * as migration_20260715_161949_initial from './20260715_161949_initial';

export const migrations = [
  {
    up: migration_20260715_161949_initial.up,
    down: migration_20260715_161949_initial.down,
    name: '20260715_161949_initial'
  },
];
