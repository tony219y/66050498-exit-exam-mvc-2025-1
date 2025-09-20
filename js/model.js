/**
 * ========================================
 * CROWDFUNDING SYSTEM - MODEL LAYER
 * ========================================
 * 
 * ไฟล์นี้ทำหน้าที่เป็น Model Layer ตามแนวคิด MVC
 * ประกอบด้วย 2 คลาสหลักตามข้อกำหนด:
 * 1. ProjectModel - สำหรับโครงการที่ไม่มี Stretch Goal
 * 2. ProjectWithStretchGoalsModel - สำหรับโครงการที่มี Stretch Goal
 * 
 * Model มีหน้าที่จัดการ Business Logic และ Business Rules
 */

import { 
    getProjectById, 
    getRewardTierById, 
    getStretchGoalsByProjectId, 
    addPledge, 
    updateProject, 
    updateRewardTier, 
    getPledgesByProjectId 
} from './data.js';

/**
 * ========================================
 * PROJECT MODEL - โมเดลโครงการพื้นฐาน
 * ========================================
 * 
 * คลาสนี้จัดการโครงการที่ไม่มีเป้าหมายย่อย (Stretch Goal)
 * มีหน้าที่ตรวจสอบสถานะการระดมทุนและการสนับสนุน
 */
class ProjectModel {
    /**
     * สร้างออบเจ็กต์ ProjectModel
     * @param {string} projectId - รหัสโครงการ
     * @throws {Error} หากไม่พบโครงการ
     */
    constructor(projectId) {
        this.project = getProjectById(projectId);
        if (!this.project) {
            throw new Error("Project not found");
        }
    }

    /**
     * ตรวจสอบว่าโครงการได้รับเงินสนับสนุนเพียงพอหรือไม่
     * @returns {boolean} true หากโครงการได้รับเงินเพียงพอ
     */
    isFunded() {
        return this.project.currentPledged >= this.project.mainFundingGoal;
    }

    /**
     * ดึงข้อมูลรายละเอียดโครงการ
     * @returns {Object} ข้อมูลโครงการ
     */
    getProjectDetails() {
        return this.project;
    }

    /**
     * ตรวจสอบความถูกต้องของการสนับสนุนตาม Business Rules
     * @param {number} amount - จำนวนเงินที่สนับสนุน
     * @param {number|null} rewardTierId - รหัสระดับรางวัล (ถ้ามี)
     * @returns {Object} ผลการตรวจสอบ {success: boolean, message: string, rewardTier: Object}
     */
    validatePledge(amount, rewardTierId) {
        // Business Rule 1: วันสิ้นสุดต้องอยู่ในอนาคต นับจากวันนี้
        if (new Date(this.project.endDate) < new Date()) {
            return { 
                success: false, 
                message: "โครงการนี้หมดเวลาระดมทุนแล้ว" 
            };
        }

        // ตรวจสอบจำนวนเงินต้องมากกว่า 0
        if (amount <= 0) {
            return { 
                success: false, 
                message: "จำนวนเงินสนับสนุนต้องมากกว่า 0" 
            };
        }

        let rewardTier = null;
        
        // ตรวจสอบระดับรางวัล (ถ้ามี)
        if (rewardTierId) {
            rewardTier = getRewardTierById(rewardTierId);
            
            // ตรวจสอบว่าระดับรางวัลเป็นของโครงการนี้หรือไม่
            if (!rewardTier || rewardTier.projectId !== this.project.id) {
                return { 
                    success: false, 
                    message: "ไม่พบระดับรางวัลที่เลือกสำหรับโครงการนี้" 
                };
            }
            
            // Business Rule 2: จำนวนเงินที่สนับสนุน ≥ ยอดขั้นต่ำของรางวัล
            if (amount < rewardTier.minAmount) {
                return { 
                    success: false, 
                    message: `จำนวนเงินสนับสนุนน้อยกว่ายอดขั้นต่ำของรางวัล (฿${rewardTier.minAmount})` 
                };
            }
            
            // ตรวจสอบโควต้าคงเหลือ
            if (rewardTier.remaining <= 0) {
                return { 
                    success: false, 
                    message: "โควต้าสำหรับระดับรางวัลนี้หมดแล้ว" 
                };
            }
        }
        
        return { success: true, rewardTier };
    }

    /**
     * ดำเนินการสนับสนุนโครงการ
     * @param {number} amount - จำนวนเงินที่สนับสนุน
     * @param {number|null} rewardTierId - รหัสระดับรางวัล (ถ้ามี)
     * @param {number} backerId - รหัสผู้สนับสนุน
     * @returns {Promise<Object>} ผลการดำเนินการ {success: boolean, message: string}
     */
    async pledge(amount, rewardTierId, backerId) {
        // ตรวจสอบความถูกต้องก่อนดำเนินการ
        const validation = this.validatePledge(amount, rewardTierId);

        // หากการตรวจสอบไม่ผ่าน
        if (!validation.success) {
            // Business Rule: เก็บจำนวนครั้งที่ถูกปฏิเสธ
            this.project.rejectedPledges += 1;
            updateProject(this.project);
            return { 
                success: false, 
                message: validation.message 
            };
        }

        // Business Rule 3: เมื่อบันทึกการสนับสนุนสำเร็จ
        // ต้องอัปเดตยอดรวม และลดจำนวนโควตาของรางวัล
        
        // อัปเดตยอดรวมโครงการ
        this.project.currentPledged += amount;
        
        // สร้างข้อมูลการสนับสนุนใหม่
        const newPledge = {
            projectId: this.project.id,
            backerId,
            amount,
            rewardTierId,
            timestamp: new Date().toISOString(),
            status: "accepted"
        };
        
        // บันทึกการสนับสนุน
        addPledge(newPledge);

        // ลดโควต้าระดับรางวัล (ถ้ามี)
        if (validation.rewardTier) {
            validation.rewardTier.remaining -= 1;
            updateRewardTier(validation.rewardTier);
        }
        
        // บันทึกการเปลี่ยนแปลงของโครงการ
        updateProject(this.project);
        
        return { 
            success: true, 
            message: "การสนับสนุนสำเร็จ!" 
        };
    }
}

/**
 * ========================================
 * PROJECT WITH STRETCH GOALS MODEL - โมเดลโครงการที่มีเป้าหมายย่อย
 * ========================================
 * 
 * คลาสนี้สืบทอดจาก ProjectModel และเพิ่มฟีเจอร์การจัดการ Stretch Goals
 * ตามข้อกำหนด: การคำนวณจะบันทึกเป้าหมายอย่างน้อย 3 ระดับ
 * และตรวจสอบได้ว่าปัจจุบันเป้าหมายใดถูกปลดล็อกแล้วบ้าง
 */
class ProjectWithStretchGoalsModel extends ProjectModel {
    /**
     * สร้างออบเจ็กต์ ProjectWithStretchGoalsModel
     * @param {string} projectId - รหัสโครงการ
     */
    constructor(projectId) {
        super(projectId);
        // โหลดข้อมูล Stretch Goals และเรียงตาม threshold จากน้อยไปมาก
        this.stretchGoals = getStretchGoalsByProjectId(projectId)
            .sort((a, b) => a.threshold - b.threshold);
    }

    /**
     * ดึงข้อมูลเป้าหมายย่อยทั้งหมดของโครงการ
     * @returns {Array} รายการเป้าหมายย่อยทั้งหมด
     */
    getStretchGoals() {
        return this.stretchGoals;
    }

    /**
     * ดึงข้อมูลเป้าหมายย่อยที่ปลดล็อกแล้ว
     * เป้าหมายจะถูกปลดล็อกเมื่อยอดสนับสนุนปัจจุบัน >= threshold
     * @returns {Array} รายการเป้าหมายย่อยที่ปลดล็อกแล้ว
     */
    getUnlockedStretchGoals() {
        return this.stretchGoals.filter(sg => 
            this.project.currentPledged >= sg.threshold
        );
    }

    /**
     * ดึงข้อมูลเป้าหมายย่อยที่ใกล้ที่สุดที่จะปลดล็อกต่อไป
     * @returns {Object|null} เป้าหมายย่อยที่ใกล้ที่สุดหรือ null หากไม่มี
     */
    getNearestUpcomingStretchGoal() {
        // ดึงเป้าหมายที่ยังไม่ได้ปลดล็อก
        const upcomingGoals = this.stretchGoals.filter(
            sg => sg.threshold > this.project.currentPledged
        ).sort((a, b) => a.threshold - b.threshold);

        // คืนค่าเป้าหมายแรกที่ใกล้ที่สุด (threshold ต่ำสุด)
        return upcomingGoals.length > 0 ? upcomingGoals[0] : null;
    }

    /**
     * ตรวจสอบว่ามีเป้าหมายย่อยหรือไม่
     * @returns {boolean} true หากมีเป้าหมายย่อย
     */
    hasStretchGoals() {
        return this.stretchGoals && this.stretchGoals.length > 0;
    }

    /**
     * คำนวณเปอร์เซ็นต์ความคืบหน้าไปสู่เป้าหมายย่อยถัดไป
     * @returns {Object} ข้อมูลความคืบหน้า {progress: number, nextGoal: Object|null}
     */
    getProgressToNextStretchGoal() {
        const nextGoal = this.getNearestUpcomingStretchGoal();
        
        if (!nextGoal) {
            return { progress: 100, nextGoal: null };
        }

        const progress = (this.project.currentPledged / nextGoal.threshold) * 100;
        return {
            progress: Math.min(progress, 100),
            nextGoal: nextGoal
        };
    }
}

// ========================================
// EXPORT - การส่งออก
// ========================================
export { ProjectModel, ProjectWithStretchGoalsModel };