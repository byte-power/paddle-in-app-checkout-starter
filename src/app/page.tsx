"use client";

import { ProductDetails } from "@/components/product-details";
import { ProductDetailsSkeleton } from "@/components/product-details-skeleton";
import { ConfigForm } from "@/components/config-form";
import { usePaddle } from "@/lib/usePaddle";
import { useSearchParams } from "next/navigation";
import { useRedirectWarning } from "@/lib/redirect";
import { useState, useEffect } from "react";

import { Suspense } from "react";

interface PaddleConfig {
  NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: string;
  NEXT_PUBLIC_PADDLE_ENV: string;
  NEXT_PUBLIC_PADDLE_PRICE_ID: string;
  BP_SUB_ID: string;
  BP_TX_ID: string;
}

function Checkout() {
  useRedirectWarning();
  const params = useSearchParams();
  const userEmail = params.get("email") ?? undefined;
  const appUserId = params.get("app-user-id") ?? undefined;
  const [configSaved, setConfigSaved] = useState(false);
  const [showConfigForm, setShowConfigForm] = useState(false);
  const [configVersion, setConfigVersion] = useState(0); // 用于强制重新渲染

  // 从 localStorage 获取配置
  const [config, setConfig] = useState<PaddleConfig | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedConfig = localStorage.getItem("paddle-config");
      if (savedConfig) {
        try {
          const parsed = JSON.parse(savedConfig);
          setConfig(parsed);
          setConfigSaved(true);
        } catch (error) {
          console.error("Failed to parse saved config:", error);
        }
      }
    }
  }, []);

  const priceId = params.get("price-id") ?? config?.NEXT_PUBLIC_PADDLE_PRICE_ID ?? "";
  const discountCode = params.get("discount-code") ?? undefined;
  const discountId = params.get("discount-id") ?? undefined;

  const { checkoutData } = usePaddle({
    priceId,
    userEmail,
    appUserId,
    discountCode,
    discountId,
    bpSubId: config?.BP_SUB_ID,
    configVersion, // 传递配置版本号
  });

  const handleConfigSaved = (newConfig: PaddleConfig) => {
    setConfig(newConfig);
    setConfigSaved(true);
    // 增加配置版本号，强制重新初始化 Paddle
    setConfigVersion((prev) => prev + 1);
  };

  const handleShowConfigForm = () => {
    setShowConfigForm(true);
  };

  const handleCloseConfigForm = () => {
    setShowConfigForm(false);
  };

  // 如果配置未保存，显示配置提示
  if (!configSaved || !config) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-xl mb-4">请先配置 Paddle 参数</div>
          <button
            onClick={handleShowConfigForm}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-md hover:bg-primary/90 text-lg"
          >
            开始配置
          </button>
        </div>

        <ConfigForm isOpen={showConfigForm} onClose={handleCloseConfigForm} onConfigSaved={handleConfigSaved} />
      </div>
    );
  }

  if (!priceId) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-xl mb-4">缺少 Price ID</div>
          <button
            onClick={handleShowConfigForm}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90"
          >
            Edit Config
          </button>
        </div>

        <ConfigForm isOpen={showConfigForm} onClose={handleCloseConfigForm} onConfigSaved={handleConfigSaved} />
      </div>
    );
  }

  return (
    <>
      <div
        className={`grid mx-auto p-0 px-2 
                    lg:w-full lg:grid-cols-[1fr_1fr] lg:p-0 lg:h-screen`}
      >
        <div className="w-full flex justify-center lg:bg-card lg:order-2 lg:h-full">
          <div
            className={`w-full max-w-[min(647px,100vw)] pt-6 
                        lg:px-8 lg:pt-16`}
          >
            {checkoutData ? <ProductDetails checkoutData={checkoutData} /> : <ProductDetailsSkeleton />}
          </div>
        </div>

        <div className="w-full max-w-[min(647px,100vw)] lg:order-1 lg:pt-10 lg:px-4 mx-auto">
          {checkoutData && (
            <h2 className="hidden lg:block text-2xl py-6 px-3 font-semibold leading-none">Payment details</h2>
          )}
          <div className="paddle-checkout-frame w-full" />
        </div>

        {/* 添加重新配置按钮 */}
        <div className="fixed top-4 right-4">
          <button
            onClick={handleShowConfigForm}
            className="bg-secondary text-secondary-foreground px-3 py-2 rounded-md hover:bg-secondary/90 text-sm"
          >
            Edit Config
          </button>
        </div>
      </div>

      {/* 配置表单弹窗 */}
      <ConfigForm isOpen={showConfigForm} onClose={handleCloseConfigForm} onConfigSaved={handleConfigSaved} />
    </>
  );
}

export default function Home() {
  return (
    <Suspense>
      <Checkout />
    </Suspense>
  );
}
