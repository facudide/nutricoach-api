import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import { addUserService, userExistsService, findUserService, googleLoginService } from "../services/users.services.js";
import { formatUser } from "../utils/user.utils.js";

export const login = async (req, res) => {
    const { username, password } = req.validatedBody;

    const userFound = await findUserService(username);
    if (!userFound) {
        return res.status(400).json({ message: "Usuario y/o contraseña incorrecto" });
    }
    if (!userFound.password) {
        // cuenta creada con Google: no tiene contraseña, solo entra con el botón de Google
        return res.status(400).json({ message: "Usuario y/o contraseña incorrectos" });
    }
    const valid = bcrypt.compareSync(password, userFound.password)
    if (!valid) {
        return res.status(400).json({ message: "Usuario y/o contraseña incorrectos" })
    }

    const token = jwt.sign({ username: username, id: userFound._id, role: userFound.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
    // mandamos tambien el usuario (sin password) para que el front tenga plan, nombre, imagen, etc.
    res.json({ message: "Login exitoso", token, id: userFound._id, role: userFound.role, user: formatUser(userFound) })

}

export const register = async (req, res, next) => {
    try {
        const { name, surname, username, age, email, password } = req.validatedBody;

        const userFound = await userExistsService(username);
        if (userFound) {
            return res.status(409).json({ message: "El usuario ya existe" });
        }

        const newUser = {
            name,
            surname,
            username,
            age,
            email,
            password,
            role: "client",
        };

        const createdUser = await addUserService(newUser);
        const token = jwt.sign({ username: username, id: createdUser._id, role: createdUser.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
        res.status(201).json({ message: "Usuario registrado exitosamente", token, id: createdUser._id, role: createdUser.role, user: formatUser(createdUser) });
    } catch (error) {
        next(error);
    }
}

export const googleLogin = async (req, res, next) => {
    try {
        const { credential } = req.validatedBody;
        const user = await googleLoginService(credential);
        const token = jwt.sign({ username: user.username, id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
        res.json({ message: "Login exitoso", token, id: user._id, role: user.role, user: formatUser(user) });
    } catch (error) {
        next(error);
    }
}
