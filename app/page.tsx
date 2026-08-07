"use client";

import { useEffect, useRef, useState } from "react";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";
import { translations } from "./translations";
import { recordWord } from "./lib/words";
import Link from "next/link";

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [modelLoading, setModelLoading] = useState(true);
  const [detections, setDetections] = useState<cocoSsd.DetectedObject[]>([]);

  useEffect(() => {
    let model: cocoSsd.ObjectDetection | null = null;
    let animationId: number;

    async function setup() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error(err);
        setError("カメラにアクセスできませんでした。権限を確認してください。");
        return;
      }

      model = await cocoSsd.load();
      setModelLoading(false);

      const detectFrame = async () => {
        if (
          videoRef.current &&
          canvasRef.current &&
          model &&
          videoRef.current.readyState === 4
        ) {
          const video = videoRef.current;
          const canvas = canvasRef.current;

          // canvasのサイズをvideoの実際の表示サイズに合わせる
          canvas.width = video.clientWidth;
          canvas.height = video.clientHeight;

          const predictions = await model.detect(video);
          // 検出結果を状態に保存
          setDetections(predictions);
          drawPredictions(predictions, video, canvas);
          predictions.forEach((pred) => {
          const ja = translations[pred.class] ?? "";
          recordWord(pred.class, ja);
        });
        }
        animationId = requestAnimationFrame(detectFrame);

      };
      detectFrame();
    }

    function drawPredictions(
      predictions: cocoSsd.DetectedObject[],
      video: HTMLVideoElement,
      canvas: HTMLCanvasElement
    ) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // videoの元解像度とcanvas表示サイズの比率を計算
      const scaleX = canvas.width / video.videoWidth;
      const scaleY = canvas.height / video.videoHeight;

      predictions.forEach((pred) => {
        const [x, y, width, height] = pred.bbox;
        const scaledX = x * scaleX;
        const scaledY = y * scaleY;
        const scaledWidth = width * scaleX;
        const scaledHeight = height * scaleY;

        // 枠を描画
        ctx.strokeStyle = "#00FF00";
        ctx.lineWidth = 2;
        ctx.strokeRect(scaledX, scaledY, scaledWidth, scaledHeight);

        // ラベル背景
        const jaLabel = translations[pred.class] ?? "";
        const label = `${pred.class}${jaLabel ? " / " + jaLabel : ""} ${(pred.score * 100).toFixed(0)}%`;
        ctx.font = "16px sans-serif";
        const textWidth = ctx.measureText(label).width;
        ctx.fillStyle = "#00FF00";
        ctx.fillRect(scaledX, scaledY - 20, textWidth + 8, 20);
        // ラベルテキスト
        ctx.fillStyle = "#000000";
        ctx.fillText(label, scaledX + 4, scaledY - 5);
      });
    }

    setup();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

    // 発音用の関数を追加
    function speakWord(word: string) {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    speechSynthesis.speak(utterance);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black">
      <h1 className="text-white text-2xl mb-4">LangOn</h1>
      
      {error ? (
        <p className="text-red-400">{error}</p>
      ) : (
        <div className="relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="rounded-lg max-w-full"
          />
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 pointer-events-none"
          />
          {/* 検出結果のボタン */}
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            {detections.map((d, i) => (
              <button
                key={i}
                onClick={() => speakWord(d.class)}
                className="bg-white text-black px-3 py-1 rounded-full text-sm"
              >
                {d.class}
                {translations[d.class] ? ` / ${translations[d.class]}` : ""}
              </button>
            ))}
          </div>

          <Link href="/words" className="text-white  text-sm mb-2">
            単語帳を見る
          </Link>
          
          {modelLoading && (
            <p className="text-white mt-2">モデルを読み込み中...</p>
          )}
        </div>
        
      )}
    </main>
    
  );
}