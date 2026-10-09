import React, { useMemo } from "react";

const DataStream: React.FC = () => {
  const characters =
    "カ●アコク★エ●コ▓◆ケ◇◇カ██◇クキク1ウ★◆◇0コ▒0◆◇キケカウ◆1コイ░█アカ0クク1◆█★░クキオ0クエ0█▓キウキオ◇█イ0█コキ★エオイ◆エ░クコイコキエオオキ◇アケエアオオオ◇◆ケ▒キコ▒イ█★キ░ウ0ケカアア0█イ◇◇コウ1◇ク00●コイク◇0イ★◇ア█0ウ◆█●ケ░◇オウ0ウオ◆イアケウエカ░オ█0コキ░コ▒カ▒0キ1イ●オ★キ◇0▓オ1ウ░ケ█イ◇▒クコオ◆░▒カオカ◆◇ク▓◆ア0ク◆★◇クケ█イイ◇●アイ★▓█1エウ▒░0●█●キ█コ█★ケ●クイ░ケ";

  const streams = useMemo(
    () =>
      Array.from({ length: 20 }).map((_, i) => {
        const length = Math.floor(Math.random() * 15) + 10;
        let text = "";
        for (let j = 0; j < length; j++) {
          text += characters[Math.floor(Math.random() * characters.length)];
        }
        return {
          left: `${i * 5}%`,
          text,
          duration: `${Math.random() * 6 + 4}s`,
          delay: `${Math.random() * 8}s`,
        };
      }),
    []
  );

  return (
    <div className="fixed inset-0 z-[1] overflow-hidden opacity-20 pointer-events-none">
      {streams.map((s, i) => (
        <pre
          key={i}
          className="absolute text-[8px] leading-[10px] font-mono text-gold whitespace-pre-wrap break-all w-[1ch]"
          style={{
            left: s.left,
            top: "-20px",
            animation: `datastream ${s.duration} linear ${s.delay} infinite`,
            textShadow: "0 0 6px var(--color-gold)",
          }}
        >
          {s.text}
        </pre>
      ))}
    </div>
  );
};

export default DataStream;
