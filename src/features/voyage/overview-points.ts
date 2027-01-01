/** Những điểm phải nằm trong khung khi nhìn từ trên cao lúc tàu sắp cập cảng (toạ độ đảo). */

import { Vector3 } from 'three';

import { DAO_BE, daoBeCoast } from './dao-be-layout';
import { coast } from './island-coast';
import { muCu } from './harbor-layout';
import { volcanoes } from './volcanoes';
import { heightAt } from './thoi-loi-layout';

export const overviewPoints = [
  ...coast.map(([x, z]) => new Vector3(x, 0, z)),
  ...muCu.shore.map(([x, z]) => new Vector3(x, 0, z)),
  ...volcanoes.map(({ x, z }) => new Vector3(x, heightAt(x, z), z)),
  ...daoBeCoast.map(([x, z]) => new Vector3(DAO_BE.x + x, 0, DAO_BE.z + z)),
];
