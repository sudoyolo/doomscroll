import { useRef, useState, useCallback } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Mousewheel } from 'swiper/modules';
import 'swiper/css';
import ShortCard from './ShortCard';
import { useShorts } from '../../hooks/useShorts';

export default function ShortsFeed({ onShare }) {
  const { shorts, loading, error, loadMore } = useShorts();
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef(null);

  const handleSlideChange = useCallback((swiper) => {
    setActiveIndex(swiper.activeIndex);
    // Load more when near the end
    if (swiper.activeIndex >= shorts.length - 3) {
      loadMore();
    }
  }, [shorts.length, loadMore]);

  if (loading && shorts.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error && shorts.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 px-6 text-center">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <Swiper
      ref={swiperRef}
      direction="vertical"
      modules={[Mousewheel]}
      mousewheel={{ forceToAxis: true }}
      slidesPerView={1}
      touchEventsTarget="wrapper"
      className="h-full w-full"
      onSlideChange={handleSlideChange}
    >
      {shorts.map((short, index) => (
        <SwiperSlide key={short.id + index}>
          <ShortCard
            short={short}
            isActive={index === activeIndex}
            onShare={() => onShare(short)}
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
