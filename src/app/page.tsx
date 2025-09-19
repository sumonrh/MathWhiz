import MathWhizClient from '@/components/math-whiz-client';
import MusicButton from '@/components/music-button';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <MusicButton />
      </div>
      <MathWhizClient />
    </main>
  );
}
