import Group from "../models/Group.js";

export const createGroup = async (req, res) => {

    try {

        const { name } = req.body;

        const inviteCode = Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

        const group = await Group.create({

            name,

            inviteCode,

            members: [req.user.id]

        });

        res.status(201).json(group);

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }

};