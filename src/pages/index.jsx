import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Customers from "./Customers";

import Warranties from "./Warranties";

import Invoices from "./Invoices";

import WarrantyItems from "./WarrantyItems";

import Categories from "./Categories";

import Settings from "./Settings";

import Projects from "./Projects";

import Properties from "./Properties";

import Engineers from "./Engineers";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Dashboard: Dashboard,
    
    Customers: Customers,
    
    Warranties: Warranties,
    
    Invoices: Invoices,
    
    WarrantyItems: WarrantyItems,
    
    Categories: Categories,
    
    Settings: Settings,
    
    Projects: Projects,
    
    Properties: Properties,
    
    Engineers: Engineers,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Dashboard />} />
                
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/Customers" element={<Customers />} />
                
                <Route path="/Warranties" element={<Warranties />} />
                
                <Route path="/Invoices" element={<Invoices />} />
                
                <Route path="/WarrantyItems" element={<WarrantyItems />} />
                
                <Route path="/Categories" element={<Categories />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/Projects" element={<Projects />} />
                
                <Route path="/Properties" element={<Properties />} />
                
                <Route path="/Engineers" element={<Engineers />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}