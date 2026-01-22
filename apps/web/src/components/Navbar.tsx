'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 gradient-brand shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16 sm:h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center">
                        <Image
                            src="/logo.png"
                            alt="Khé Como?"
                            width={120}
                            height={48}
                            className="h-10 sm:h-12 w-auto drop-shadow-lg"
                            priority
                        />
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-8">
                        <Link
                            href="/explore"
                            className="text-white/90 hover:text-white font-medium transition-colors duration-200"
                        >
                            Explorar
                        </Link>
                        <Link
                            href="/feed"
                            className="text-white/90 hover:text-white font-medium transition-colors duration-200"
                        >
                            Comunidad
                        </Link>
                        <Link
                            href="/dashboard"
                            className="text-white/90 hover:text-white font-medium transition-colors duration-200"
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/profile"
                            className="text-white/90 hover:text-white font-medium transition-colors duration-200"
                        >
                            Perfil
                        </Link>
                        <Link
                            href="/login"
                            className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-full font-semibold 
                         backdrop-blur-sm border border-white/30 transition-all duration-200
                         hover:scale-105"
                        >
                            Iniciar Sesión
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="md:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
                        aria-label="Toggle menu"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            {isMenuOpen ? (
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            ) : (
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 6h16M4 12h16M4 18h16"
                                />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Mobile Navigation */}
                {isMenuOpen && (
                    <div className="md:hidden pb-4 space-y-2">
                        <Link
                            href="/explore"
                            className="block text-white/90 hover:text-white py-2 font-medium transition-colors"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Explorar
                        </Link>
                        <Link
                            href="/feed"
                            className="block text-white/90 hover:text-white py-2 font-medium transition-colors"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Comunidad
                        </Link>
                        <Link
                            href="/dashboard"
                            className="block text-white/90 hover:text-white py-2 font-medium transition-colors"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/profile"
                            className="block text-white/90 hover:text-white py-2 font-medium transition-colors"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Perfil
                        </Link>
                        <Link
                            href="/login"
                            className="inline-block bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-full 
                         font-semibold backdrop-blur-sm border border-white/30 mt-2"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Iniciar Sesión
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
