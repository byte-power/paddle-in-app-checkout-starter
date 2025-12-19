"use client";

import { CheckoutOpenLineItem, type Environments, initializePaddle, type Paddle, type Theme } from "@paddle/paddle-js";
import type { CheckoutEventsData } from "@paddle/paddle-js/types/checkout/events";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";

interface PaddleConfig {
  NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: string;
  NEXT_PUBLIC_PADDLE_ENV: string;
  NEXT_PUBLIC_PADDLE_PRICE_ID: string;
  BP_SUB_ID: string;
  BP_TX_ID: string;
}

/**
 * Builds an array of items for the checkout.
 * It splits the priceId by commas and creates an item for each priceId.
 * @param priceId - The priceId to create an item for.
 * @returns An array of items for the checkout.
 */
function buildItems(priceId: string | undefined): CheckoutOpenLineItem[] {
  const allPriceIds = priceId?.split(",");
  return allPriceIds?.map((priceId) => ({ priceId, quantity: 1 })) || [];
}

// 从 localStorage 获取配置
function getConfigFromStorage(): PaddleConfig | null {
  if (typeof window === "undefined") return null;

  try {
    const savedConfig = localStorage.getItem("paddle-config");
    return savedConfig ? JSON.parse(savedConfig) : null;
  } catch (error) {
    console.error("Failed to parse saved config:", error);
    return null;
  }
}

interface UsePaddleProps {
  priceId: string | undefined;
  userEmail?: string;
  // RevenueCat customer ID
  appUserId?: string;
  discountCode?: string;
  discountId?: string;
  bpSubId?: string;
  configVersion?: number;
}

export function usePaddle({
  priceId,
  userEmail,
  appUserId,
  discountCode,
  discountId,
  bpSubId,
  configVersion,
}: UsePaddleProps) {
  const { forcedTheme } = useTheme();
  const router = useRouter();
  const [paddle, setPaddle] = useState<Paddle | null>(null);
  const [checkoutData, setCheckoutData] = useState<CheckoutEventsData | null>(null);
  const [config, setConfig] = useState<PaddleConfig | null>(getConfigFromStorage());

  const handleCheckoutEvents = (event: CheckoutEventsData) => {
    setCheckoutData(event);
  };

  useEffect(() => {
    // 从 localStorage 重新获取配置
    const savedConfig = getConfigFromStorage();
    setConfig(savedConfig);
  }, [configVersion]); // 当 configVersion 变化时重新获取配置

  useEffect(() => {
    // 重置 Paddle 状态，强制重新初始化
    if (configVersion !== undefined) {
      setPaddle(null);
      setCheckoutData(null);
    }
  }, [configVersion]);

  useEffect(() => {
    if (!paddle?.Initialized && config) {
      const clientToken = config.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
      const environment = config.NEXT_PUBLIC_PADDLE_ENV;

      if (clientToken && environment) {
        initializePaddle({
          token: clientToken,
          environment: environment as Environments,
          eventCallback: (event) => {
            if (event.name === "checkout.completed") {
              router.push(`/checkout_redirect/success?txn=${event.data?.transaction_id}`);
            }

            if (event.data && event.name) {
              handleCheckoutEvents(event.data);
            }
          },
          checkout: {
            settings: {
              variant: "one-page",
              displayMode: "inline",
              theme: forcedTheme as Theme,
              frameTarget: "paddle-checkout-frame",
              frameInitialHeight: 450,
              frameStyle: "width: 100%; background-color: transparent; border: none",
            },
          },
        }).then(async (paddle) => {
          if (paddle && priceId) {
            setPaddle(paddle);

            // 构建 customData
            const customData: Record<string, string> = {};
            if (appUserId) {
              customData.app_user_id = appUserId;
            }
            if (bpSubId || config.BP_SUB_ID) {
              customData.bp_sub_id = bpSubId || config.BP_SUB_ID;
            }
            if (config.BP_TX_ID) {
              customData.bp_tx_id = config.BP_TX_ID;
            }

            paddle.Checkout.open({
              ...(userEmail && { customer: { email: userEmail } }),
              ...(Object.keys(customData).length > 0 && { customData }),
              items: buildItems(priceId),
              ...(discountCode ? { discountCode } : discountId ? { discountId } : {}),
            });
          }
        });
      }
    }
  }, [
    paddle?.Initialized,
    priceId,
    userEmail,
    forcedTheme,
    router,
    appUserId,
    discountCode,
    discountId,
    config,
    bpSubId,
    configVersion,
  ]);

  return {
    checkoutData,
    paddle,
    config,
  };
}
