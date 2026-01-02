import 'keen-slider/keen-slider.min.css'
import { useKeenSlider } from 'keen-slider/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import React from 'react'

const RoomMediaCarousel = ({ property, room, Wrapper=React.Fragment }) => {
    const [sliderRef, instanceRef] = useKeenSlider({
        loop: true,
    })


    let roomMedia = property.images.filter(
        (media) => media.tag === room?.name
    )
    if (!room) {
        roomMedia = property.images;
    }

    if (roomMedia.length === 0) {
        roomMedia.push({
            url: '/room.jpg',
            type: 'IMAGE',
            title: 'No media available',
        })
    }

    return (
        <div className="relative w-full h-48">
            {/* Arrow Buttons */}
            <button
                onClick={(e) => {e.stopPropagation(); instanceRef.current?.prev() }}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 dark:text-black bg-white p-2 rounded-full shadow hover:bg-white"
                aria-label="Previous"
            >
                <ChevronLeft className="h-5 w-5" />
            </button>
            <button
                onClick={(e) => {e.stopPropagation(); instanceRef.current?.next() }}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 dark:text-black bg-white p-2 rounded-full shadow hover:bg-white"
                aria-label="Next"
            >
                <ChevronRight className="h-5 w-5" />
            </button>

            {/* Slider */}
            <div ref={sliderRef} className="keen-slider h-full">
                {roomMedia.map((media, idx) => (
                    <Wrapper key={idx}>
                    <div className="keen-slider__slide relative h-48 w-full">
                        {media.type === 'VIDEO' ? (
                            <video
                                src={media.url}
                                controls
                                className="aspect-video w-full h-full rounded"
                                loading="lazy"
                            />
                        ) : (
                            <Image
                                src={media.url}
                                alt={room?.occupancyType || property.name}
                                fill
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                priority={idx === 0}
                                className="aspect-video rounded"
                                loading={idx === 0 ? undefined : "lazy"}
                            />
                        )}
                    </div>
                    </Wrapper>
                ))}
                <div className="absolute bottom-2 left-2 bg-[#612CA2] dark:bg-[#3E2C5F] text-white px-2 py-1 rounded text-sm">
                    {roomMedia.length} {roomMedia.length > 1 ? 'Photos' : 'Photo'}
                </div>
            </div>
        </div>
    )
}

export default RoomMediaCarousel