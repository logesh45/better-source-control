class Better < Formula
  desc "Agent-native source control for high-parallelism software work"
  homepage "https://github.com/logesh45/better-source-control"

  if OS.mac? && Hardware::CPU.arm?
    target = "aarch64-apple-darwin"
    sha = "71325465abb8eb41b1dda7a7541997d1da6f56d541209fa2cfbc129b98687fbd"
  elsif OS.mac?
    target = "x86_64-apple-darwin"
    sha = "7539028d9abb0ff998e41532f9bda56b8e8a1a976cca34803b45be43882412ef"
  elsif OS.linux? && Hardware::CPU.arm?
    target = "aarch64-unknown-linux-gnu"
    sha = "ce2d061e9a08ef35d4c944613f9d0e7f050c4bc14b3b0a17a395164a05254c03"
  elsif OS.linux?
    target = "x86_64-unknown-linux-gnu"
    sha = "cd860a4fac3d4e224c880e06c163dca2451f6644ecefea05cd04620e697b4525"
  else
    odie "Unsupported platform for Better"
  end

  url "https://github.com/logesh45/better-source-control/releases/download/v0.6.1/better-0.6.1-#{target}.tar.gz"
  sha256 sha
  license any_of: ["MIT", "Apache-2.0"]

  def install
    bin.install "bin/better"
    bin.install "bin/better-remote"
  end

  test do
    assert_match version.to_s, shell_output("#{bin}/better --version")
    assert_match "Usage:", shell_output("#{bin}/better-remote --help")
  end
end
