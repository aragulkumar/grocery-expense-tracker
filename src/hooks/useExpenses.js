import { useState, useEffect } from 'react';
import {
    collection,
    query,
    where,
    orderBy,
    onSnapshot,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../utils/firebase';

/**
 * useExpenses — real-time Firestore CRUD for expenses.
 * @param {object|null} user - Firebase user
 */
export function useExpenses(user) {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setExpenses([]);
            setLoading(false);
            return;
        }

        const q = query(
            collection(db, 'expenses'),
            where('uid', '==', user.uid),
            orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
            setExpenses(data);
            setLoading(false);
        });

        return unsubscribe;
    }, [user]);

    const addExpense = async (expense) => {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const dateObj = new Date(expense.date);
        const day = dateObj.getDate();
        const month = dateObj.getMonth() + 1;
        const year = dateObj.getFullYear();
        const dateStr = `${day}-${monthNames[month - 1]}-${year}`;

        await addDoc(collection(db, 'expenses'), {
            uid: user.uid,
            item: expense.item,
            amount: parseFloat(expense.amount),
            category: expense.category,
            notes: expense.notes || '',
            date: dateStr,
            day,
            month,
            year,
            imageUrl: expense.imageUrl || '',
            createdAt: serverTimestamp(),
        });
    };

    const addExpenses = async (expenseList) => {
        for (const expense of expenseList) {
            await addDoc(collection(db, 'expenses'), {
                uid: user.uid,
                ...expense,
                createdAt: serverTimestamp(),
            });
        }
    };

    const updateExpense = async (id, updates) => {
        await updateDoc(doc(db, 'expenses', id), updates);
    };

    const deleteExpense = async (id) => {
        await deleteDoc(doc(db, 'expenses', id));
    };

    return { expenses, loading, addExpense, addExpenses, updateExpense, deleteExpense };
}
