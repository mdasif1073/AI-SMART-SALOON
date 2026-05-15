import { collection, doc, getDoc, getDocs, setDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "./firebase";
import { calculateDistanceInKm, Coordinates } from "./locationServices";

export interface Branch {
  id: string;
  name: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface Customer {
  id: string; // The deepface customer_id
  name: string;
  visits: {
    branchId: string;
    date: string;
    services: string[];
  }[];
  feedback: string[]; // Feedback on past products/recommendations
}

// ----------------------------------------
// BRANCH (NATURALS) SERVICES
// ----------------------------------------

export async function ensureDummyBranches() {
  const branchesRef = collection(db, "naturals");
  const snap = await getDocs(branchesRef);
  
  if (snap.empty) {
    console.log("No branches found. Seeding dummy branches...");
    const dummyBranches: Branch[] = [
      { id: "branch_anna_nagar", name: "Naturals Salon Anna Nagar", city: "Chennai", address: "2nd Avenue, Anna Nagar", latitude: 13.0827, longitude: 80.2707 },
      { id: "branch_indiranagar", name: "Naturals Salon Indiranagar", city: "Bangalore", address: "100 Feet Road, Indiranagar", latitude: 12.9784, longitude: 77.6408 },
      { id: "branch_bandra", name: "Naturals Salon Bandra", city: "Mumbai", address: "Linking Road, Bandra West", latitude: 19.0623, longitude: 72.8354 },
      { id: "branch_connaught", name: "Naturals Salon Connaught Place", city: "New Delhi", address: "Inner Circle, Connaught Place", latitude: 28.6304, longitude: 77.2177 },
      { id: "branch_paris", name: "Naturals Salon Paris", city: "Paris", address: "Champs-Elysees", latitude: 48.8566, longitude: 2.3522 },
      { id: "branch_ny", name: "Naturals Salon NY", city: "New York", address: "Broadway", latitude: 40.7128, longitude: -74.0060 }
    ];

    for (const b of dummyBranches) {
      await setDoc(doc(db, "naturals", b.id), b);
    }
  }
}

export async function getNearestBranch(userCoords: Coordinates): Promise<Branch | null> {
  await ensureDummyBranches();
  
  const branchesRef = collection(db, "naturals");
  const snap = await getDocs(branchesRef);
  
  if (snap.empty) return null;

  let nearestBranch: Branch | null = null;
  let minDistance = Infinity;

  snap.forEach((docSnap) => {
    const data = docSnap.data() as Branch;
    if (data.latitude && data.longitude) {
      const distance = calculateDistanceInKm(userCoords, { latitude: data.latitude, longitude: data.longitude });
      if (distance < minDistance) {
        minDistance = distance;
        nearestBranch = { ...data, id: docSnap.id };
      }
    }
  });

  return nearestBranch;
}

// ----------------------------------------
// CUSTOMER SERVICES
// ----------------------------------------

export async function getCustomer(customerId: string): Promise<Customer | null> {
  if (!customerId) return null;
  const docRef = doc(db, "customers", customerId);
  const snap = await getDoc(docRef);
  if (snap.exists()) {
    return { id: snap.id, ...snap.data() } as Customer;
  }
  return null;
}

export async function registerOrUpdateCustomerVisit(customerId: string, branchId: string) {
  if (!customerId) return;
  const docRef = doc(db, "customers", customerId);
  const snap = await getDoc(docRef);
  
  const visitRecord = {
    branchId,
    date: new Date().toISOString(),
    services: ["AI Analysis"]
  };

  if (snap.exists()) {
    await updateDoc(docRef, {
      visits: arrayUnion(visitRecord)
    });
  } else {
    // New customer
    await setDoc(docRef, {
      name: customerId,
      visits: [visitRecord],
      feedback: []
    });
  }
}

// ----------------------------------------
// GENERIC DATA SERVICES (Dynamic Fields)
// ----------------------------------------

/**
 * Stores arbitrary data for a customer, identified by their name.
 * Uses merge: true so it doesn't overwrite existing unstructured data.
 */
export async function saveGenericCustomerData(customerName: string, data: Record<string, any>) {
  if (!customerName) return;
  // Using customerName as the document ID
  const docRef = doc(db, "customers", customerName);
  await setDoc(docRef, data, { merge: true });
}

/**
 * Stores arbitrary data for a Naturals branch, identified by location and address.
 * Uses merge: true to keep existing fields intact.
 */
export async function saveGenericBranchData(location: string, address: string, data: Record<string, any>) {
  if (!location || !address) return;
  // Create a valid document ID from location and address
  const branchId = `${location}_${address}`.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  const docRef = doc(db, "naturals", branchId);
  await setDoc(docRef, { ...data, location, address }, { merge: true });
}
