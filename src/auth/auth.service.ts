import {
  Injectable,
  Inject,
  UnauthorizedException,
  ConflictException,
  InternalServerErrorException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Pool } from "pg";
import * as bcrypt from "bcrypt";
import { DATABASE_POOL } from "../config/database.config";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { ApiResponse } from "../common/interfaces/response.interface";

@Injectable()
export class AuthService {
  constructor(
    @Inject(DATABASE_POOL) private pool: Pool,
    private jwtService: JwtService,
  ) {}

  async register(
    registerDto: RegisterDto,
  ): Promise<ApiResponse<{ id: number; name: string; email: string }>> {
    try {
      const { name, email, password } = registerDto;

      const existing = await this.pool.query(
        "SELECT id FROM users WHERE email = $1",
        [email],
      );
      if (existing.rows.length > 0) {
        throw new ConflictException("Email already in use");
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await this.pool.query(
        "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email",
        [name, email, hashedPassword],
      );

      return {
        success: true,
        message: "User registered successfully",
        data: result.rows[0],
      };
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      throw new InternalServerErrorException(`Registration failed: ${error}`);
    }
  }

  async login(
    loginDto: LoginDto,
  ): Promise<
    ApiResponse<{
      accessToken: string;
      user: { id: number; name: string; email: string };
    }>
  > {
    try {
      const { email, password } = loginDto;

      const result = await this.pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email],
      );

      const user = result.rows[0];
      if (!user) throw new UnauthorizedException("Invalid email or password");

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch)
        throw new UnauthorizedException("Invalid email or password");

      const payload = { sub: user.id, email: user.email };
      const accessToken = this.jwtService.sign(payload);

      return {
        success: true,
        message: "Login successful",
        data: {
          accessToken,
          user: { id: user.id, name: user.name, email: user.email },
        },
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new InternalServerErrorException(`Login failed: ${error}`);
    }
  }
}
