"use client";

import React, { useEffect, useState } from "react";
import { Card, Breadcrumb } from "flowbite-react";
import { HiHome } from "react-icons/hi";
import Image from "next/image";
import Link from "next/link";
import { parseCookies } from "nookies";
import SERVER_URL from "../../urlConfig/serverUrl";

const UserProfile = () => {
  const [userinfo, setUserInfo] = useState({
    fullName: {
      firstName: "",
      lastName: "",
    },
    address: "",
    email: "",
    phone: "",
    occupation: "",
    post: "",
    profileImagePath: "",
  });

  useEffect(() => {
    const cookies = parseCookies();
    setUserInfo({
      fullName:
        {
          firstName: cookies.firstName,
          lastName: cookies.lastName,
        } || "User",

      address: cookies.address || "—",
      phone: cookies.contactNumber || "—",
      email: cookies.email || "—",
      occupation: cookies.occupation || "—",
      post: cookies.post || "—",
      profileImagePath:
        (cookies.profileImagePath || "").replace(/^~/, ""),
    });
  }, []);

  return (
    <div>
      <Breadcrumb
        aria-label="Solid background breadcrumb example"
        className="bg-slate-200 px-5 py-3  rounded-md mt-4"
      >
        <Breadcrumb.Item icon={HiHome}>
          <Link href="/dashboard">Dashboard</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>Users Profile</Breadcrumb.Item>
      </Breadcrumb>
      <div className="mt-4">
        <Card className="max-auto">
          <div className="items-start">
            <Image
              src={userinfo.profileImagePath.startsWith("/") ? `${SERVER_URL}${userinfo.profileImagePath}` : "/noavatar.png"}
              width={200}
              height={200}
              alt="User Profile"
              className="rounded-full"
            />
          </div>

          <div className="px-4 sm:px-0">
            <h3 className="text-base font-semibold leading-7 text-cyan-600">
              Personal information
            </h3>
          </div>
          <div className="mt-6 border-t border-gray-100">
            <dl className="divide-y divide-gray-100">
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Full name
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {userinfo.fullName.firstName} {userinfo.fullName.lastName}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Address
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {userinfo.address}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Email address
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {userinfo.email}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Phone Number
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {userinfo.phone}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Occupation
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {userinfo.occupation}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Post
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {userinfo.post}
                </dd>
              </div>
            </dl>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default UserProfile;
