import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { IconSearch } from '@/components/Icons'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <section className="px-6 py-24 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center shadow-glow-purple mx-auto mb-6">
            <IconSearch size={32} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">404</h1>
          <p className="text-gray-400 mb-8">Такой страницы нет на трансфермаркте FTCL-2.</p>
          <Link
            href="/"
            className="inline-flex px-8 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl font-semibold text-white transition-all shadow-glow-purple"
          >
            На главную
          </Link>
        </div>
      </section>
    </div>
  )
}
