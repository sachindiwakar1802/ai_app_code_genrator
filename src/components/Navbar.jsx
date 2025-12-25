import React from 'react';
import { IoMdSunny } from "react-icons/io";
import { FaUserAlt } from "react-icons/fa";
import { MdOutlineSettingsSuggest } from "react-icons/md";

const Navbar = () => {
  return (
    <div className='nav flex items-center justify-between h-[90px] border-b border-gray-800 px-6'>
      {/* Logo sticks to the left */}
      <div className='logo'>
        <h3 className='text-[25px] font-[700] sp-text'>Code UI</h3>
      </div>

      {/* Icons container pushed from right */}
      <div className='flex gap-6 text-2xl items-center'>
        <IoMdSunny className='cursor-pointer hover:text-yellow-500' />
        <FaUserAlt className='cursor-pointer hover:text-indigo-500' />
        <MdOutlineSettingsSuggest className='cursor-pointer hover:text-indigo-500' />
      </div>
    </div>
  );
};

export default Navbar;
