import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import { DataProvider } from './contexts/DataContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Timeline from './pages/Timeline'
import Checklist from './pages/Checklist'
import Contracts from './pages/Contracts'
import Budget from './pages/Budget'

export default function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/timeline" element={<Timeline />} />
              <Route path="/checklist" element={<Checklist />} />
              <Route path="/contracts" element={<Contracts />} />
              <Route path="/budget" element={<Budget />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </DataProvider>
    </ThemeProvider>
  )
}
