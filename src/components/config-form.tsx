"use client";

import { useState, useEffect } from "react";

interface PaddleConfig {
  NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: string;
  NEXT_PUBLIC_PADDLE_ENV: string;
  NEXT_PUBLIC_PADDLE_PRICE_ID: string;
  BP_SUB_ID: string;
  BP_TX_ID: string;
}

interface ConfigFormProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: (config: PaddleConfig) => void;
}

export function ConfigForm({ isOpen, onClose, onConfigSaved }: ConfigFormProps) {
  const [config, setConfig] = useState<PaddleConfig>({
    NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "",
    NEXT_PUBLIC_PADDLE_ENV: "sandbox",
    NEXT_PUBLIC_PADDLE_PRICE_ID: "",
    BP_SUB_ID: "",
    BP_TX_ID: "",
  });

  useEffect(() => {
    // 从 localStorage 加载配置
    const savedConfig = localStorage.getItem("paddle-config");
    if (savedConfig) {
      try {
        const parsed = JSON.parse(savedConfig);
        // 确保所有字段都有值，避免 undefined
        setConfig({
          NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: parsed.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || "",
          NEXT_PUBLIC_PADDLE_ENV: parsed.NEXT_PUBLIC_PADDLE_ENV || "sandbox",
          NEXT_PUBLIC_PADDLE_PRICE_ID: parsed.NEXT_PUBLIC_PADDLE_PRICE_ID || "",
          BP_SUB_ID: parsed.BP_SUB_ID || "",
          BP_TX_ID: parsed.BP_TX_ID || "",
        });
      } catch (error) {
        console.error("Failed to parse saved config:", error);
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 保存到 localStorage
    localStorage.setItem("paddle-config", JSON.stringify(config));

    // 通知父组件配置已保存
    onConfigSaved(config);
    onClose();
  };

  const handleInputChange = (key: keyof PaddleConfig, value: string) => {
    setConfig((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Paddle Config</h2>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-2xl">
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="clientToken" className="block text-sm font-medium mb-2">
                Client Token
              </label>
              <input
                id="clientToken"
                type="text"
                value={config.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN}
                onChange={(e) => handleInputChange("NEXT_PUBLIC_PADDLE_CLIENT_TOKEN", e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="输入你的 Paddle Client Token"
                required
              />
            </div>

            <div>
              <label htmlFor="environment" className="block text-sm font-medium mb-2">
                Environment
              </label>
              <select
                id="environment"
                value={config.NEXT_PUBLIC_PADDLE_ENV}
                onChange={(e) => handleInputChange("NEXT_PUBLIC_PADDLE_ENV", e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="sandbox">Sandbox</option>
                <option value="production">Production</option>
              </select>
            </div>

            <div>
              <label htmlFor="priceId" className="block text-sm font-medium mb-2">
                Price ID
              </label>
              <input
                id="priceId"
                type="text"
                value={config.NEXT_PUBLIC_PADDLE_PRICE_ID}
                onChange={(e) => handleInputChange("NEXT_PUBLIC_PADDLE_PRICE_ID", e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="输入你的 Price ID"
                required
              />
            </div>

            <div>
              <label htmlFor="bpSubId" className="block text-sm font-medium mb-2">
                BP Sub ID
              </label>
              <input
                id="bpSubId"
                type="text"
                value={config.BP_SUB_ID}
                onChange={(e) => handleInputChange("BP_SUB_ID", e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="输入你的 BP Sub ID"
              />
            </div>

            <div>
              <label htmlFor="bpTxId" className="block text-sm font-medium mb-2">
                BP Transaction ID
              </label>
              <input
                id="bpTxId"
                type="text"
                value={config.BP_TX_ID}
                onChange={(e) => handleInputChange("BP_TX_ID", e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="输入你的 BP Transaction ID"
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-secondary text-secondary-foreground py-2 px-4 rounded-md hover:bg-secondary/90 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-primary text-primary-foreground py-2 px-4 rounded-md hover:bg-primary/90 transition-colors"
              >
                Save
              </button>
            </div>
          </form>

          <div className="mt-4 text-sm text-muted-foreground">
            <p>The config will be saved to local storage, and will not be uploaded to the server.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
