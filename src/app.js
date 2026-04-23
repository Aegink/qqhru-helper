/**
 * 齐大教务助手 — 共享单例
 * 所有模块通过 import app from './app' 获取同一个对象引用，
 * 然后将自身挂载上去（如 app.Config = { ... }）。
 * 运行时行为与原单文件中的 EducationHelper 完全一致。
 */
const EducationHelper = {};

export default EducationHelper;
