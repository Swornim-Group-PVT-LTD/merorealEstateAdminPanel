/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "merorealestateapi.swornimgroup.com.np",
        pathname: "/**",
      },
    ],
  },
};

module.exports = nextConfig;
