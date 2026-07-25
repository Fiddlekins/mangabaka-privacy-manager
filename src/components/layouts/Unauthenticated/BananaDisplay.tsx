import maofull from "@/assets/maofull.svg";
import {BananaIcon} from "lucide-react";
import {useState} from "react";

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randElement<T>(arr: T[]) {
  return arr[randInt(0, arr.length - 1)];
}

type Point = [number, number];

export function generateBestCandidatePoints(
  width: number,
  height: number,
  numPoints: number,
  k: number = 20
): Point[] {
  const points: Point[] = [];
  if (numPoints <= 0) return points;
  points.push([Math.random() * width, Math.random() * height]);
  for (let i = 1; i < numPoints; i++) {
    let bestCandidate: Point | null = null;
    let bestDistance = -1;
    for (let c = 0; c < k; c++) {
      const candidate: Point = [Math.random() * width, Math.random() * height];
      let minDistance = Infinity;
      for (const p of points) {
        const dist = Math.hypot(candidate[0] - p[0], candidate[1] - p[1]);
        if (dist < minDistance) {
          minDistance = dist;
        }
      }
      if (minDistance > bestDistance) {
        bestDistance = minDistance;
        bestCandidate = candidate;
      }
    }
    if (bestCandidate) {
      points.push(bestCandidate);
    }
  }
  return points;
}

// Duplicate elements to control relative probability
const bananaSizes = [
  'w-[35cqw] h-[35cqw]',
  'w-[40cqw] h-[40cqw]',
  'w-[40cqw] h-[40cqw]',
  'w-[40cqw] h-[40cqw]',
  'w-[45cqw] h-[45cqw]',
  'w-[45cqw] h-[45cqw]',
];

const bananaRotations = [
  '-rotate-20',
  'rotate-0',
  'rotate-20',
];

const bananaColors = [
  'text-rose-200',
  'text-rose-300',
  'text-rose-400',
  'text-rose-400',
  'text-rose-400',
  'text-rose-500',
  'text-rose-600',
];

export function BananaDisplay() {
  const [bananas] = useState(() => {
    const count = randInt(3, 5);
    const points = generateBestCandidatePoints(1, 1, count);
    const bananas = [];
    for (let i = 0; i < count; i++) {
      const [x, y] = points[i]!;
      bananas.push({
        x: 15 + (x * 45),
        y: 15 + (y * 45),
        sizeClass: randElement(bananaSizes),
        colorClass: randElement(bananaColors),
        rotationClass: randElement(bananaRotations),
      });
    }
    return bananas;
  });
  return (
    <div className="@container relative overflow-hidden rounded-t-xl aspect-4/3 bg-muted/50">
      {bananas.map((banana, index) => (
        <BananaIcon
          key={index}
          className={`absolute -translate-x-1/2 -translate-y-1/2 ${banana.colorClass} ${banana.rotationClass} ${banana.sizeClass} `}
          style={{left: `${banana.x}%`, top: `${banana.y}%`}}
        />
      ))}
      <img
        src={maofull}
        alt="A certain feline creature hiding bananas behind it"
        className="absolute -right-2 -bottom-2 z-20 h-full object-cover hover:animate-vibrate opacity-100"
      />
    </div>
  );
}
