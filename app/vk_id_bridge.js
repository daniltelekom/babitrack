window.babitrackerVkLogin = function (appId) {
  return new Promise(function (resolve, reject) {
    var VKID = window.VKIDSDK;
    if (!VKID) {
      reject(new Error('VK ID SDK не загружен'));
      return;
    }

    var redirectUrl = window.location.origin + window.location.pathname;
    try {
      VKID.Config.init({
        app: Number(appId),
        redirectUrl: redirectUrl,
        responseMode: VKID.ConfigResponseMode.Callback,
        source: VKID.ConfigSource.LOWCODE,
        scope: 'email',
      });
    } catch (e) {
      reject(e);
      return;
    }

    var overlay = document.createElement('div');
    overlay.setAttribute('id', 'babitracker-vk-overlay');
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:100000;background:rgba(13,15,26,.72);' +
      'display:flex;align-items:center;justify-content:center;padding:20px;';

    var panel = document.createElement('div');
    panel.style.cssText =
      'background:#fff;border-radius:16px;padding:20px 18px 16px;' +
      'width:min(360px,100%);box-shadow:0 16px 48px rgba(0,0,0,.28);' +
      'font-family:system-ui,-apple-system,sans-serif;';

    var title = document.createElement('div');
    title.textContent = 'Вход через VK';
    title.style.cssText =
      'font-weight:700;font-size:16px;margin-bottom:12px;color:#1C1B22;';

    var container = document.createElement('div');
    container.setAttribute('id', 'babitracker-vk-container');

    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Отмена';
    cancel.style.cssText =
      'margin-top:14px;width:100%;border:0;background:transparent;' +
      'color:#666;font-size:14px;padding:8px;cursor:pointer;';

    var settled = false;
    function cleanup() {
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }

    function fail(err) {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err || new Error('Ошибка VK ID'));
    }

    function ok(data) {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(data);
    }

    cancel.onclick = function () {
      fail(new Error('Вход через VK отменён'));
    };

    panel.appendChild(title);
    panel.appendChild(container);
    panel.appendChild(cancel);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    function unwrapPayload(payload) {
      if (!payload) return null;
      if (payload.code || payload.token || payload.silent_token || payload.access_token) {
        return payload;
      }
      if (payload.payload) return unwrapPayload(payload.payload);
      if (payload.data) return unwrapPayload(payload.data);
      return payload;
    }

    function finishFromPayload(rawPayload) {
      var payload = unwrapPayload(rawPayload);
      if (!payload) {
        fail(new Error('VK вернул пустой ответ'));
        return;
      }

      // Новый SDK: code + device_id → exchangeCode → access_token
      var code = payload.code;
      var deviceId = payload.device_id || payload.deviceId;
      if (code && deviceId && VKID.Auth && typeof VKID.Auth.exchangeCode === 'function') {
        VKID.Auth.exchangeCode(code, deviceId)
          .then(function (data) {
            // Не шлём access_token на VPS: он привязан к IP браузера.
            // id_token проверяется на сервере через id.vk.ru/oauth2/public_info.
            var idToken =
              (data && (data.id_token || data.idToken)) || null;
            var silentToken =
              (data && (data.token || data.silent_token || data.silentToken)) ||
              null;
            var uuid = (data && data.uuid) || payload.uuid || null;
            var userId =
              (data && (data.user_id || data.userId)) != null
                ? String(data.user_id || data.userId)
                : null;
            if (idToken || (silentToken && uuid)) {
              ok({
                // Старый Flutter читает accessToken — кладём туда JWT.
                accessToken: idToken,
                idToken: idToken,
                userId: userId,
                silentToken: silentToken,
                uuid: uuid,
              });
              return;
            }
            fail(
              new Error(
                'VK exchangeCode без id_token. Ключи: ' +
                  JSON.stringify(Object.keys(data || {})),
              ),
            );
          })
          .catch(function (err) {
            fail(err || new Error('Не удалось обменять code VK'));
          });
        return;
      }

      // Старый путь: silent token + uuid
      var silentToken =
        payload.token || payload.silent_token || payload.silentToken || null;
      var uuid = payload.uuid || null;
      if (silentToken && uuid) {
        ok({ silentToken: silentToken, uuid: uuid });
        return;
      }

      fail(
        new Error(
          'VK не вернул code/token. Ключи: ' +
            JSON.stringify(Object.keys(payload || {})),
        ),
      );
    }

    try {
      var oneTap = new VKID.OneTap();
      oneTap
        .render({
          container: container,
          showAlternativeLogin: true,
          oauthList: ['mail_ru', 'ok_ru'],
        })
        .on(VKID.WidgetEvents.ERROR, function (error) {
          var msg =
            (error && (error.message || error.error || error.error_description)) ||
            'Ошибка VK ID';
          fail(new Error(String(msg)));
        })
        .on(VKID.OneTapInternalEvents.LOGIN_SUCCESS, finishFromPayload);
    } catch (error) {
      fail(error);
    }
  });
};
