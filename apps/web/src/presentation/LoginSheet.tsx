import { useState } from "react";
import type { AuthSession } from "@cunchao/shared";
import {
  loginWithPhone,
  loginWithWechat,
  requestPhoneCode,
} from "../data/auth";
type WechatWindow = Window & {
  wx?: {
    login?: (options: {
      fail?: (error: unknown) => void;
      success?: (result: { code?: string }) => void;
    }) => void;
  };
};

export function LoginSheet({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (session: AuthSession) => void;
}) {
  const [mode, setMode] = useState<"wechat" | "phone">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("请输入手机号获取真实短信验证码");
  const [submitting, setSubmitting] = useState(false);

  const sendCode = async () => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setMessage("请输入 11 位中国大陆手机号");
      return;
    }
    setSubmitting(true);
    try {
      const result = await requestPhoneCode(phone);
      setMessage(`验证码已发送至 ${result.maskedPhone}，5 分钟内有效`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "验证码发送失败，请稍后再试",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const submitPhone = async () => {
    setSubmitting(true);
    try {
      onSuccess(await loginWithPhone(phone, code));
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "登录失败，请稍后再试",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const submitWechat = async () => {
    setSubmitting(true);
    try {
      const wechatCode = await getWechatLoginCode();
      onSuccess(await loginWithWechat(wechatCode));
    } catch {
      setMessage("微信授权未完成，请使用手机号登录");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-overlay">
      <div className="login-sheet">
        <button className="sheet-close" onClick={onClose}>
          关闭
        </button>
        <h2>登录村超账号</h2>
        <p>收藏和互动记录保存在当前设备。</p>
        <div className="segmented login-tabs">
          <button
            className={mode === "wechat" ? "selected" : ""}
            onClick={() => setMode("wechat")}
          >
            微信登录
          </button>
          <button
            className={mode === "phone" ? "selected" : ""}
            onClick={() => setMode("phone")}
          >
            手机验证码
          </button>
        </div>
        {mode === "wechat" ? (
          <div className="wechat-login">
            <div className="wechat-mark">微</div>
            <strong>使用微信一键登录</strong>
            <p>请在支持微信登录的客户端中使用。</p>
            <button
              className="wechat-button"
              disabled={submitting}
              onClick={submitWechat}
            >
              {submitting ? "登录中..." : "微信登录"}
            </button>
          </div>
        ) : (
          <div className="phone-login">
            <label>
              手机号
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="请输入手机号"
                inputMode="tel"
              />
            </label>
            <label>
              验证码
              <div>
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="请输入短信验证码"
                  inputMode="numeric"
                />
                <button disabled={submitting} onClick={sendCode}>
                  获取验证码
                </button>
              </div>
            </label>
            <button
              className="primary-wide"
              disabled={submitting}
              onClick={submitPhone}
            >
              {submitting ? "登录中..." : "登录"}
            </button>
          </div>
        )}
        <small>{message}</small>
      </div>
    </div>
  );
}

function getWechatLoginCode() {
  return new Promise<string>((resolve, reject) => {
    const wx = (window as WechatWindow).wx;
    if (!wx?.login) {
      reject(new Error("WECHAT_ENV_REQUIRED"));
      return;
    }
    wx.login({
      fail: reject,
      success: (result) => {
        if (result.code) resolve(result.code);
        else reject(new Error("WECHAT_CODE_MISSING"));
      },
    });
  });
}
