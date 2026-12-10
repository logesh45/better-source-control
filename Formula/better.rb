class Better < Formula
  desc "Agent-native source control for high-parallelism software work"
  homepage "https://github.com/logesh45/better-source-control"

  if OS.mac? && Hardware::CPU.arm?
    target = "aarch64-apple-darwin"
    sha = "87c99a65ce484fe19939291d36f289c608cd7c91e989373204fc0cba9d9233e4"
  elsif OS.mac?
    target = "x86_64-apple-darwin"
    sha = "5464f923cf65c56805df9b5423141cb0eef53c538c153aa8d404ff12edb775e9"
  elsif OS.linux? && Hardware::CPU.arm?
    target = "aarch64-unknown-linux-gnu"
    sha = "67d213343fbb7fd82509d69b5a472eaefdee125b43156aa9c0a12ce81a57d05a"
  elsif OS.linux?
    target = "x86_64-unknown-linux-gnu"
    sha = "b2372cd611db86876b8d885ae14aa874e52dd453073b269530dca7962d67c07f"
  else
    odie "Unsupported platform for Better"
  end

  url "https://github.com/logesh45/better-source-control/releases/download/v0.6.0/better-0.6.0-#{target}.tar.gz"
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
