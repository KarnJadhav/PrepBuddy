
import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

export function useCourseProgress(courseId, lessonsCount) {
  const { user } = useAuth();
  const [completedLessons, setCompletedLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const fetchProgress = async () => {
      try {
        const userDocRef = doc(db, 'userProgress', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const data = userDoc.data();
          setCompletedLessons(data[courseId] || []);
        } else {
          setCompletedLessons([]);
        }
      } catch (error) {
        setCompletedLessons([]);
      }
      setLoading(false);
    };
    fetchProgress();
  }, [user, courseId]);

  const markLessonComplete = async (lessonIdx) => {
    if (!user) return;
    try {
      const userDocRef = doc(db, 'userProgress', user.uid);
      const userDoc = await getDoc(userDocRef);
      let progressData = {};
      if (userDoc.exists()) {
        progressData = userDoc.data();
      }
      const updatedLessons = progressData[courseId] ? [...progressData[courseId]] : [];
      if (!updatedLessons.includes(lessonIdx)) {
        updatedLessons.push(lessonIdx);
      }
      progressData[courseId] = updatedLessons;
      await setDoc(userDocRef, progressData, { merge: true });
      setCompletedLessons(updatedLessons);
    } catch (error) {
      // Optionally handle error
    }
  };

  return { completedLessons, markLessonComplete, loading };
}
