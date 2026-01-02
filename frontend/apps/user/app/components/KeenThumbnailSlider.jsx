import React from "react";
import { useKeenSlider } from "keen-slider/react";
import "keen-slider/keen-slider.min.css";
import Image from "next/image";
// import "./styles.css";

function ThumbnailPlugin(mainRef) {
  return (slider) => {
    function removeActive() {
      slider.slides.forEach((slide) => {
        slide.classList.remove("active");
      });
    }
    function addActive(idx) {
      slider.slides[idx].classList.add("active");
    }

    function addClickEvents() {
      slider.slides.forEach((slide, idx) => {
        slide.addEventListener("click", () => {
          if (mainRef.current) mainRef.current.moveToIdx(idx);
        });
      });
    }

    slider.on("created", () => {
      if (!mainRef.current) return;
      addActive(slider.track.details.rel);
      addClickEvents();
      mainRef.current.on("animationStarted", (main) => {
        removeActive();
        const next = main.animator.targetIdx || 0;
        addActive(main.track.absToRel(next));
        slider.moveToIdx(Math.min(slider.track.details.maxIdx, next));
      });
    });
  };
}

export default function KeenThumbnailSlider({ images }) {
  const [sliderRef, instanceRef] = useKeenSlider({
    initial: 0,
  });
  const [thumbnailRef] = useKeenSlider(
    {
      initial: 0,
      slides: {
        perView: 4,
        spacing: 10,
      },
    },
    [ThumbnailPlugin(instanceRef)]
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      <div className="col-span-3 relative rounded-xl overflow-hidden">
        <div ref={sliderRef} className="keen-slider">
          {images.map((image, idx) => (
            <div key={idx} className={`keen-slider__slide number-slide${idx}`}>
              <div className="relative aspect-video w-full border-[#5F259F] rounded-xl overflow-hidden">
                {image.type === "VIDEO" ? (
                  <video
                    src={image.url}
                    controls
                    className="w-full h-full object-cover rounded-xl"
                    autoPlay
                    loop
                    muted
                  />
                ) : (
                  <Image
                    src={image.url}
                    alt={image.title || "Property"}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 75vw, 60vw"
                    priority={idx === 0}
                    className="object-cover rounded-xl"
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
        <div className="col-span-1 w-full mx-auto">
          <div
            className="pl-10 md:pl-0 flex md:grid w-full grid-cols-2 gap-x-4 md:gap-y-2 md:gap-x-1 overflow-x-scroll md:overflow-x-hidden md:overflow-y-scroll md:max-h-[500px] no-scrollbar keen-slider thumbnail"
            ref={thumbnailRef}
          >
            {images &&
              images.length > 0 &&
              images.map((media, idx) => (
                <div
                  key={media.id}
                  className={`relative cursor-pointer rounded-lg keen-slider__slide number-slide${idx} aspect-video`}
                >
                  {media.type === "VIDEO" ? (
                    <>
                      <Image
                        src={
                          media.url.replace(/\.mp4$/, ".jpg") ||
                          "/video-thumbnail.jpg"
                        }
                        alt={media.title || `Video ${idx + 1}`}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover"
                      />
                    </>
                  ) : (
                    <>
                      <Image
                        src={media.url}
                        alt={media.title || `Property view ${idx + 1}`}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover"
                      />
                    </>
                  )}
                </div>
              ))}
          </div>
        </div>
    </div>
  );
}
