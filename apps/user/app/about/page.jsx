import Link from 'next/link';
import React from 'react';
const page = (props) => {
    return (<div className='max-w-7xl mx-auto my-10 md:my-20  px-4 sm:px-6 lg:px-8 h-[62vh]'>
        <h3 className="text-lg md:text-2xl font-bold mb-8 border-b-2 border-[#5f259e] pb-0.5 inline-block">
            About Livonto
        </h3>
        <div>
            <p className="text-sm md:text-lg md:font-semibold leading-relaxed mb-8">
                <Link
                    className="underline text-[#5f259e]"
                    href="https://www.linkedin.com/in/ayushman-agarwal-1ab93b294/"
                >
                    Ayushman Agarwal
                </Link>{" "}
                and{" "}
                <Link
                    className="underline text-[#5f259e]"
                    href="https://www.linkedin.com/in/aditiya-agarwal-0b8377245/"
                >
                    Aditiya Agarwal
                </Link>{" "}
                , co-founders and students at St. Xavier’s College, Kolkata,
                identified a gap in the PG rental market and launched Livonto - a
                trusted platform simplifying the search for quality
                accommodations.
            </p>

            <p className="text-sm md:text-lg md:font-semibold leading-relaxed mb-8">
                With a vision to create a thriving community of happy tenants,
                Livonto streamlines the PG search process, ensuring students can
                effortlessly find and secure suitable housing while also
                benefiting PG owners.
            </p>

            <p className="text-sm md:text-lg md:font-semibold leading-relaxed">
                Leading the tech innovation, CTO{" "}
                <Link
                    className="underline text-[#5f259e]"
                    href="https://www.linkedin.com/in/amaanansari101/"
                >
                    Amaan Ansari
                </Link>{" "}
                is developing a robust platform that enables students to explore
                PGs seamlessly from anywhere, redefining the student housing
                experience with efficiency and reliability.
            </p>
        </div>
    </div>

    );
};

export default page;