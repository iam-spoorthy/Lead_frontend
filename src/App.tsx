import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import LeadsPage from '@/pages/LeadsPage'

const qc = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/leads" replace />} />
          <Route path="/leads" element={<LeadsPage />} />
          <Route path="/leads/:id" element={<LeadsPage />} />
          <Route path="/leads/:id/edit" element={<LeadsPage />} />
          <Route path="/board" element={<LeadsPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            background: 'rgba(12, 12, 22, 0.95)',
            border: '1px solid rgba(167, 139, 250, 0.3)',
            color: 'var(--text)',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '13px',
            borderRadius: '14px',
            boxShadow: '0 16px 48px rgba(0,0,0,0.5), 0 0 24px rgba(167,139,250,0.1)',
          },
        }}
      />
    </QueryClientProvider>
  )
}
