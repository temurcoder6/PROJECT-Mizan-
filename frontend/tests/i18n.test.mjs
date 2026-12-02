import assert from 'node:assert/strict';
import test from 'node:test';
import { getUiLang, translateText } from '../src/lib/i18n.js';

test('getUiLang resolves all 4 languages accurately', () => {
  assert.equal(getUiLang({ voiceLang: 'uz-UZ', uiScript: 'lat' }), 'uz');
  assert.equal(getUiLang({ voiceLang: 'uz-Cyrl-UZ', uiScript: 'cyrl' }), 'uz-cyrl');
  assert.equal(getUiLang({ voiceLang: 'ru-RU', uiScript: 'ru' }), 'ru');
  assert.equal(getUiLang({ voiceLang: 'en-US', uiScript: 'en' }), 'en');
});

test('translateText translates static and dynamic UI text to Russian and English', () => {
  assert.equal(translateText('Bosh sahifa', 'ru'), 'Главная');
  assert.equal(translateText('Bosh sahifa', 'en'), 'Home');
  assert.equal(translateText('Kartalar va hamyonlar', 'ru'), 'Карты и кошельки');
  assert.equal(translateText('Kartalar va hamyonlar', 'en'), 'Cards & wallets');
  assert.equal(translateText('12 kun qoldi', 'ru'), 'осталось 12 дн.');
  assert.equal(translateText('12 kun qoldi', 'en'), '12 days left');
  assert.equal(translateText("Ogohlantirishlar: 3 ta", 'ru'), 'Уведомления: 3');
  assert.equal(translateText("Ogohlantirishlar: 3 ta", 'en'), 'Alerts: 3');
  assert.equal(translateText("Bosh sahifa", 'uz-cyrl'), 'Бош саҳифа');
  assert.equal(translateText("Bosh sahifa", 'uz'), 'Bosh sahifa');
});
