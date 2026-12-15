import styles from "./Odometer.module.css";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

// 숫자 굴러가기: 자리마다 0~9 띠를 세워 두고, 새 숫자 칸까지 위아래로 굴린다
export default function Odometer({ value }: { value: number }) {
  const places = String(value).split("");

  return (
    <span className={styles.odometer}>
      {/* 화면 읽기 프로그램은 진짜 숫자만 읽는다 */}
      <span className="sr-only">{value}</span>
      <span className={styles.digits} aria-hidden="true">
        {places.map((d, i) => (
          // 오른쪽 끝 자리부터 key 를 붙여서, 자리 수가 늘어도 일의 자리는 그대로 굴러가게
          <span key={places.length - i} className={styles.window}>
            <span className={styles.reel} style={{ translate: `0 ${-Number(d)}em` }}>
              {DIGITS.map((n) => (
                <span key={n} className={styles.digit}>
                  {n}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
