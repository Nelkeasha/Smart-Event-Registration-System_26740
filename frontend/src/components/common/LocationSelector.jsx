import { useState, useEffect } from 'react';
import axios from 'axios';
import { Label } from '../ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '../ui/select';

export function LocationSelector({ onLocationSelect, className }) {
    // Locations API is public (used during signup when user is not logged in)

    // State for lists
    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [sectors, setSectors] = useState([]);
    const [cells, setCells] = useState([]);
    const [villages, setVillages] = useState([]);

    // State for selections (Values are IDs)
    const [selectedProvince, setSelectedProvince] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('');
    const [selectedSector, setSelectedSector] = useState('');
    const [selectedCell, setSelectedCell] = useState('');
    const [selectedVillage, setSelectedVillage] = useState('');

    // Load Provinces on mount
    useEffect(() => {
        const fetchProvinces = async () => {
            try {
                const res = await axios.get('/api/locations/provinces');
                if (Array.isArray(res.data)) {
                    setProvinces(res.data);
                } else {
                    console.error("Expected array for provinces but got:", res.data);
                    setProvinces([]);
                }
            } catch (err) {
                console.error("Failed to load provinces", err);
                setProvinces([]);
            }
        };
        fetchProvinces();
    }, []);

    // Load Districts when Province changes
    useEffect(() => {
        if (!selectedProvince) {
            // Clear districts when province is cleared - use setTimeout to avoid synchronous setState
            const timer = setTimeout(() => setDistricts([]), 0);
            return () => clearTimeout(timer);
        }
        const fetchDistricts = async () => {
            try {
                const res = await axios.get(`/api/locations/provinces/${selectedProvince}/districts`);
                if (Array.isArray(res.data)) {
                    setDistricts(res.data);
                } else {
                    console.error("Expected array for districts but got:", res.data);
                    setDistricts([]);
                }
            } catch (err) {
                console.error("Failed to load districts", err);
                setDistricts([]);
            }
        };
        fetchDistricts();
    }, [selectedProvince]);

    // Load Sectors when District changes
    useEffect(() => {
        if (!selectedDistrict) {
            // Clear sectors when district is cleared
            const timer = setTimeout(() => setSectors([]), 0);
            return () => clearTimeout(timer);
        }
        const fetchSectors = async () => {
            try {
                const res = await axios.get(`/api/locations/districts/${selectedDistrict}/sectors`);
                if (Array.isArray(res.data)) {
                    setSectors(res.data);
                } else {
                    console.error("Expected array for sectors but got:", res.data);
                    setSectors([]);
                }
            } catch (err) {
                console.error("Failed to load sectors", err);
                setSectors([]);
            }
        };
        fetchSectors();
    }, [selectedDistrict]);

    // Load Cells when Sector changes
    useEffect(() => {
        if (!selectedSector) {
            // Clear cells when sector is cleared
            const timer = setTimeout(() => setCells([]), 0);
            return () => clearTimeout(timer);
        }
        const fetchCells = async () => {
            try {
                const res = await axios.get(`/api/locations/sectors/${selectedSector}/cells`);
                if (Array.isArray(res.data)) {
                    setCells(res.data);
                } else {
                    console.error("Expected array for cells but got:", res.data);
                    setCells([]);
                }
            } catch (err) {
                console.error("Failed to load cells", err);
                setCells([]);
            }
        };
        fetchCells();
    }, [selectedSector]);

    // Load Villages when Cell changes
    useEffect(() => {
        if (!selectedCell) {
            // Clear villages when cell is cleared
            const timer = setTimeout(() => setVillages([]), 0);
            return () => clearTimeout(timer);
        }
        const fetchVillages = async () => {
            try {
                const res = await axios.get(`/api/locations/cells/${selectedCell}/villages`);
                if (Array.isArray(res.data)) {
                    setVillages(res.data);
                } else {
                    console.error("Expected array for villages but got:", res.data);
                    setVillages([]);
                }
            } catch (err) {
                console.error("Failed to load villages", err);
                setVillages([]);
            }
        };
        fetchVillages();
    }, [selectedCell]);

    // Cleanup downstream selections when upstream changes
    const handleProvinceChange = (val) => {
        setSelectedProvince(val);
        setSelectedDistrict('');
        setSelectedSector('');
        setSelectedCell('');
        setSelectedVillage('');
        onLocationSelect(null); // Reset selection
    };

    const handleDistrictChange = (val) => {
        setSelectedDistrict(val);
        setSelectedSector('');
        setSelectedCell('');
        setSelectedVillage('');
        onLocationSelect(null);
    };

    const handleSectorChange = (val) => {
        setSelectedSector(val);
        setSelectedCell('');
        setSelectedVillage('');
        onLocationSelect(null);
    };

    const handleCellChange = (val) => {
        setSelectedCell(val);
        setSelectedVillage('');
        onLocationSelect(null);
    };

    const handleVillageChange = (val) => {
        setSelectedVillage(val);

        // Find names for summary
        const p = provinces.find(x => String(x.id) === selectedProvince)?.name;
        const d = districts.find(x => String(x.id) === selectedDistrict)?.name;
        const s = sectors.find(x => String(x.id) === selectedSector)?.name;
        const c = cells.find(x => String(x.id) === selectedCell)?.name;
        const v = villages.find(x => String(x.id) === val)?.name;

        // Return both ID and detailed names
        onLocationSelect({
            id: val,
            details: {
                province: p,
                district: d,
                sector: s,
                cell: c,
                village: v
            }
        });
    };

    return (
        <div className={`space-y-4 ${className}`}>
            <div className="space-y-2">
                <Label>Province</Label>
                <Select value={selectedProvince} onValueChange={handleProvinceChange}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select Province" />
                    </SelectTrigger>
                    <SelectContent>
                        {provinces.map((p) => (
                            <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <Label>District</Label>
                <Select value={selectedDistrict} onValueChange={handleDistrictChange} disabled={!selectedProvince}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select District" />
                    </SelectTrigger>
                    <SelectContent>
                        {districts.map((d) => (
                            <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Sector</Label>
                    <Select value={selectedSector} onValueChange={handleSectorChange} disabled={!selectedDistrict}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select Sector" />
                        </SelectTrigger>
                        <SelectContent>
                            {sectors.map((s) => (
                                <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Cell</Label>
                    <Select value={selectedCell} onValueChange={handleCellChange} disabled={!selectedSector}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select Cell" />
                        </SelectTrigger>
                        <SelectContent>
                            {cells.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-2">
                <Label>Village</Label>
                <Select value={selectedVillage} onValueChange={handleVillageChange} disabled={!selectedCell}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select Village" />
                    </SelectTrigger>
                    <SelectContent>
                        {villages.map((v) => (
                            <SelectItem key={v.id} value={String(v.id)}>{v.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
